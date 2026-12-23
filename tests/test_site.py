import struct
import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.references = []
        self.resources = []
        self.tags = Counter()
        self.meta = []
        self.tabs = {}
        self.panels = {}
        self.html_attributes = {}

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        self.tags[tag] += 1
        if tag == "html":
            self.html_attributes = attributes
        if tag == "meta":
            self.meta.append(attributes)
        if "id" in attributes:
            self.ids.append(attributes["id"])
        for attribute in ("aria-controls", "aria-labelledby"):
            if attribute in attributes:
                self.references.extend(attributes[attribute].split())
        if tag == "a" and attributes.get("href", "").startswith("#"):
            self.references.append(attributes["href"][1:])
        if tag == "use" and attributes.get("href", "").startswith("#"):
            self.references.append(attributes["href"][1:])
        if tag == "script" and attributes.get("src"):
            self.resources.append(attributes["src"])
        if tag == "link" and attributes.get("href"):
            self.resources.append(attributes["href"])
        if attributes.get("role") == "tab":
            self.tabs[attributes.get("data-version")] = attributes.get("aria-controls")
        if attributes.get("role") == "tabpanel":
            self.panels[attributes.get("data-panel")] = attributes.get("id")


class SiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.parser = SiteParser()
        cls.parser.feed(cls.html)

    def test_language_title_and_description(self):
        self.assertEqual(self.parser.html_attributes.get("lang"), "fr")
        self.assertIn("<title>GitHub sans jargon", self.html)
        descriptions = [item for item in self.parser.meta if item.get("name") == "description"]
        self.assertEqual(len(descriptions), 1)
        self.assertGreater(len(descriptions[0].get("content", "")), 80)

    def test_single_main_heading(self):
        self.assertEqual(self.parser.tags["h1"], 1)
        self.assertEqual(self.parser.tags["main"], 1)

    def test_unique_ids_and_valid_references(self):
        duplicates = [value for value, count in Counter(self.parser.ids).items() if count > 1]
        self.assertEqual(duplicates, [])
        missing = sorted(set(self.parser.references) - set(self.parser.ids))
        self.assertEqual(missing, [])

    def test_local_resources_exist(self):
        self.assertIn("styles.css", self.parser.resources)
        self.assertIn("script.js", self.parser.resources)
        for resource in self.parser.resources:
            self.assertFalse(resource.startswith(("http://", "https://", "//")), resource)
            self.assertTrue((ROOT / resource).is_file(), resource)

    def test_no_external_frames_or_scripts(self):
        self.assertEqual(self.parser.tags["iframe"], 0)
        for resource in self.parser.resources:
            if resource.endswith(".js"):
                self.assertFalse(resource.startswith(("http://", "https://", "//")))

    def test_version_tabs_match_panels(self):
        self.assertEqual(set(self.parser.tabs), {"1", "2", "3"})
        self.assertEqual(set(self.parser.panels), {"1", "2", "3"})
        for version, panel_id in self.parser.tabs.items():
            self.assertEqual(self.parser.panels[version], panel_id)

    def test_ai_tabs_note_is_at_beginning(self):
        self.assertLess(self.html.index('class="ai-tabs-note"'), self.html.index('id="interet"'))
        self.assertIn('Chat seul ou Code + GitHub ?', self.html)
        self.assertIn('selon les accès autorisés', self.html)
        self.assertIn('comparer et restaurer les versions', self.html)

    def test_value_proposition_precedes_technical_explanations(self):
        self.assertLess(self.html.index('id="interet"'), self.html.index('id="declic"'))
        self.assertIn('GitHub est un <strong>classeur partagé</strong>', self.html)
        self.assertEqual(self.html.count('class="value-card"'), 3)
        self.assertIn('href="#interet">Pourquoi GitHub ?</a>', self.html)

    def test_social_card_png_dimensions(self):
        data = (ROOT / "assets" / "social-card.png").read_bytes()
        self.assertEqual(data[:8], b"\x89PNG\r\n\x1a\n")
        self.assertEqual(struct.unpack(">II", data[16:24]), (1200, 630))
        self.assertTrue((ROOT / "assets" / "social-card.svg").is_file())

    def test_pages_files_exist(self):
        self.assertTrue((ROOT / ".nojekyll").is_file())
        workflow = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
        self.assertIn("actions/configure-pages@v5", workflow)
        self.assertIn("actions/upload-pages-artifact@v3", workflow)
        self.assertIn("actions/deploy-pages@v4", workflow)
        self.assertIn("path: _site", workflow)


if __name__ == "__main__":
    unittest.main()
