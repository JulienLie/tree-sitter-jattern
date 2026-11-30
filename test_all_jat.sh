#!/bin/bash

# Directory containing the Jattern and Java tests
TEST_DIR="/home/julien/Documents/phd/Pyttern/tests/tests_files_jattern"

TOTAL=0
SUCCESS=0
FAILED=0

TREE_SITTER="./node_modules/.bin/tree-sitter"
if [ ! -x "$TREE_SITTER" ]; then
    TREE_SITTER="npx tree-sitter"
fi

echo "Starting bulk parse test on $TEST_DIR"
echo "--------------------------------------"

while IFS= read -r -d '' FILE; do
    ((TOTAL++))
    OUTPUT=$($TREE_SITTER parse "$FILE" --quiet 2>&1)
    EXIT_CODE=$?

    if [ $EXIT_CODE -eq 0 ] && [[ ! "$OUTPUT" =~ "ERROR" ]] && [[ ! "$OUTPUT" =~ "MISSING" ]]; then
        ((SUCCESS++))
    else
        ((FAILED++))
        echo "✗ $FILE"
        echo "$OUTPUT" | grep -i -E "error|missing" | head -n 5
    fi
done < <(find "$TEST_DIR" -type f \( -name "*.jat" -o -name "*.java" \) -print0 | sort -z)

echo "--------------------------------------"
echo "Total: $TOTAL"
echo "Success: $SUCCESS"
echo "Failed: $FAILED"

if [ $FAILED -eq 0 ]; then
    echo "All files parsed successfully!"
    exit 0
else
    echo "Some files failed to parse."
    exit 1
fi
