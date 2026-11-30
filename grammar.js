/**
 * @file Grammar for the Jattern Query Language
 * @author Julien Liénard <julien.lienard@uclouvain.be>
 * @license MIT
 */

const java = require("tree-sitter-java/grammar");

const IDENTIFIER_REGEX = /[\p{XID_Start}_$][\p{XID_Continue}\u00A2_$]*/;

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar(java, {
  name: "jattern",

  word: $ => $._identifier_terminal,

  rules: {
    _identifier_terminal: _ => IDENTIFIER_REGEX,

    _hash: _ => token(prec(10, '#')),
    _multiple_hash: _ => token(prec(10, '#*')),
    _hash_number: _ => token(prec(10, /#\([ \t]*[0-9]+[ \t]*(,[ \t]*[0-9]*[ \t]*)?\)/)),
    _immediate_identifier: _ => token.immediate(IDENTIFIER_REGEX),

    simple_wildcard: $ => $._hash,
    multiple_wildcard: $ => $._multiple_hash,
    number_wildcard: $ => $._hash_number,

    var_wildcard: $ => seq(
      $._hash,
      field("name", alias($._immediate_identifier, $.identifier))
    ),

    contains_wildcard: $ => prec(100, choice(
      seq(
        token(prec(100, '#<{')),
        $.expression,
        token(prec(100, '}>'))
      ),
      seq(
        token(prec(100, '#<')),
        $.expression,
        '>'
      )
    )),

    compound_wildcard: $ => prec(10, seq(
      choice($._hash, alias($._hash_number, $.wildcard_number)),
      field("body", $.block)
    )),

    multiple_compound_wildcard: $ => prec(10, seq(
      $._multiple_hash,
      field("body", $.block)
    )),

    identifier: ($, _) => choice(
      $.simple_wildcard,
      $.var_wildcard,
      $._identifier_terminal
    ),

    primary_expression: ($, original) => choice(
      prec(10, $.simple_wildcard),
      prec(10, $.var_wildcard),
      prec(10, $.multiple_wildcard),
      prec(10, $.number_wildcard),
      prec(10, $.contains_wildcard),
      original
    ),

    formal_parameters: $ => seq(
      '(',
      choice(
        $.receiver_parameter,
        seq(
          optional(seq($.receiver_parameter, ',')),
          commaSep(choice(
            $.formal_parameter,
            $.spread_parameter,
            $.multiple_wildcard,
            $.number_wildcard,
          )),
        ),
      ),
      ')',
    ),

    statement: ($, original) => choice(
      $.compound_wildcard,
      $.multiple_compound_wildcard,
      original
    ),

    _class_body_declaration: ($, original) => choice(
      $.compound_wildcard,
      $.multiple_compound_wildcard,
      original
    ),

    interface_body: $ => seq(
      '{',
      repeat(choice(
        $.compound_wildcard,
        $.multiple_compound_wildcard,
        $.constant_declaration,
        $.enum_declaration,
        $.method_declaration,
        $.class_declaration,
        $.interface_declaration,
        $.record_declaration,
        $.annotation_type_declaration,
        ';',
      )),
      '}',
    ),
  }
});

/**
 * Creates a rule to match one or more of the rules separated by a comma
 *
 * @param {RuleOrLiteral} rule
 *
 * @returns {SeqRule}
 */
function commaSep1(rule) {
  return seq(rule, repeat(seq(',', rule)));
}

/**
 * Creates a rule to optionally match one or more of the rules separated by a comma
 *
 * @param {RuleOrLiteral} rule
 *
 * @returns {ChoiceRule}
 */
function commaSep(rule) {
  return optional(commaSep1(rule));
}
