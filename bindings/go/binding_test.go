package tree_sitter_jattern_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_jattern "github.com/julienlie/tree-sitter-jattern/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_jattern.Language())
	if language == nil {
		t.Errorf("Error loading Jattern grammar")
	}
}
