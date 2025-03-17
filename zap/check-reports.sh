#!/bin/bash

REPORTS_DIR="./reports"

# Check if reports directory exists
if [ ! -d "$REPORTS_DIR" ]; then
  echo "Reports directory not found at $REPORTS_DIR"
  exit 1
fi

# Get the latest report files
echo "Latest ZAP scan reports:"
echo "------------------------"

# List files by modification time (newest first)
for report in $(find $REPORTS_DIR -name "*.html" -type f -exec ls -lt {} \; | head -n 3 | awk '{print $9}'); do
  echo "Report: $report"
  # Get report file size
  size=$(ls -lh "$report" | awk '{print $5}')
  echo "Size: $size"
  # Get report modification time
  mod_time=$(ls -lt "$report" | awk '{print $6, $7, $8}')
  echo "Last modified: $mod_time"
  echo ""
done

echo "To view a report, open it in your browser."
