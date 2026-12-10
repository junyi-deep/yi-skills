import argparse
from pathlib import Path
import sys

import yaml

from yi_ui import validate_profile

parser = argparse.ArgumentParser(description="Validate a yi-ui profile and its CSS token files.")
parser.add_argument("directory", type=Path)
try:
    data = validate_profile(parser.parse_args().directory)
except (OSError, ValueError, yaml.YAMLError) as error:
    sys.exit(str(error))
print(f"Validated {data['id']}@{data['version']}")
