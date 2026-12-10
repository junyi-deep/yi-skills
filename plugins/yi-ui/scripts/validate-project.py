import argparse
import os
from pathlib import Path
import sys

import yaml

from yi_ui import Library

parser = argparse.ArgumentParser(description="Validate a yi-ui project configuration and profile ancestry.")
parser.add_argument("directory", type=Path)
try:
    root = parser.parse_args().directory
    library = Library(root, Path(os.environ.get("YI_UI_HOME") or Path.home() / ".yi-ui").expanduser())
    result = library.project_resolution(required=True)
    for name in ("PRODUCT.md", "DESIGN.md"):
        path = root / name
        if not path.read_text(encoding="utf-8").strip():
            raise ValueError(f"{path}: expected nonempty project guidance")
except (OSError, ValueError, yaml.YAMLError) as error:
    sys.exit(str(error))
print(f"Validated project using {result['profile']['id']}@{result['profile']['version']}")
