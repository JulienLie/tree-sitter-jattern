import XCTest
import SwiftTreeSitter
import TreeSitterJattern

final class TreeSitterJatternTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_jattern())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading Jattern grammar")
    }
}
