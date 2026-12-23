#!/bin/bash
# push_data_travel.sh — publish a trip's bird CSV from Downloads.
#
# Usage:  ./push_data_travel.sh peru      (or: mexico)
#
# Finds the newest matching Google Sheets export in ~/Downloads, drops any
# rows with no species name (e.g. a trailing #N/A row), saves it as
# data/<trip>/birds.csv in the repo, then commits and pushes.
# To add a trip: add a line to the case block below.

set -e
REPO="$HOME/Desktop/github/travel-planning"
TRIP="$1"

case "$TRIP" in
  peru)   PATTERN="Bird Targets_ 2027 Travel - PE Sites*.csv" ;;
  mexico) PATTERN="Bird Targets_ 2027 Travel - MX Sites*.csv" ;;
  *) echo "Usage: $0 peru|mexico"; exit 1 ;;
esac

SRC=$(IFS=; ls -t "$HOME/Downloads/"$PATTERN 2>/dev/null | head -1 || true)
if [ -z "$SRC" ]; then
  echo "No file matching \"$PATTERN\" in ~/Downloads."
  exit 1
fi

DEST="$REPO/data/$TRIP/birds.csv"
mkdir -p "$(dirname "$DEST")"
# keep the header, then only rows whose first cell (species name) isn't empty
awk -F',' 'NR==1 || ($1 != "" && $1 != "#N/A")' "$SRC" > "$DEST"
rm "$SRC"
echo "Saved $(basename "$SRC") -> data/$TRIP/birds.csv"

cd "$REPO"
git add "data/$TRIP/birds.csv"
git commit -m "Update $TRIP birds.csv - $(date '+%Y-%m-%d %H:%M')"
git push
