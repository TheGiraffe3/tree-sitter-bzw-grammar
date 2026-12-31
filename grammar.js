/**
 * @file BZFlag grammar for tree-sitter.
 * @author Loymdayddaud
 * @license MIT
 * @comment This file exposes these words for highlighting:
 *          - object
 *          - keyword
 *          - value
 *          - singletoken
 *          - bzdbvariable
 *          - end
 *          - comment
 */

/// <reference types="tree-sitter-cli/dsl" />

// Allows case insensitivity for
// whatever the user hands us.
const capitalize = word => token(prec(1, new RegExp(
  word.split('').map(c => `[${c.toLowerCase()}${c.toUpperCase()}]`).join('')
)));

// A list of end words that can be highlighted differently.
const END_WORDS = [
  'end',
  'enddef',
  'endface',
]

// A list of objects to be highlighted differently.
const OBJECTS = [
  // 1.x objects.
  'box',
  'pyramid',
  'teleporter',
  'base',
  'link',
  'zone',
  // 2.x objects.
  'mesh',
  'arc',
  'meshbox',
  'cone',
  'meshpyr',
  'sphere',
  'tetra',
  'weapon',
  'waterLevel',
  'dynamicColor',
  'textureMatrix',
  'material',
  'physics',
  'transform',
  // Mesh parts.
  'face',
  // Special objects.
  'define',
  'group',
  'include',
  'options',
  'world',
  // Custom objects provided by plugins.
  // This is the place to update if your
  // plugin adds a new object that you
  // want highlighted.
  'checkpoint', // Checkpoint, allejo
  'msgzone', // CustomZoneSample, official
  'deathzone', // DeathZones, Loymdayddaud + mappedDeathZones, allejo
  'dmz', // DemilitarizedZones, allejo
  'spawnzone', // mappedDeathZones, allejo
  'messagezone', // MessageZones, Loymdayddaud
  'neutralzone', // neutralZones, allejo
  'noloss', // noLossZones, Zehra
  'shotlimitzone', // shotLimitZones, allejo
  'flagstayzone', // flagStay, official
  'timeddeathzone', // timedDeathZones, Loymdayddaud
  'wwzone', // wwzones, official
  'teleport', // unreleased plugin, Loymdayddaud
	'teleportationoptions', // Teleportation, Loymdayddaud
	'teleportpoint', // Teleportation, Loymdayddaud
	'teleportzone', // Teleportation, Loymdayddaud
]

// A list of tokens that don't have a value and
// should be highlighted in a different color.
const SINGLE_TOKENS = [
	// Official.
  'drivethrough',
  'nolighting',
  'noradar',
  'noshadow',
  'passable',
  'ricochet',
  'shootthrough',
  // Teleportation, by Loymdayddaud.
  'globalteleportation',
  'allowsavepos',
  'noteleportertosavepos',
  'teleportdisruptsteammates',
]

// A list of words that will be used as
// keywords instead of objects regardless
// of the OBJECTS array.
const KEYWORD_NOT_OBJECT = [
  // Official.
  'zoneflag',
	// Teleportation, by Loymdayddaud.
	'teleporton',
]

// The actual grammar.
export default grammar({
  name: "bzw",

  extras: $ => [
    /[ \t]/,
    $.comment,
  ],

  rules: {
    source_file: $ => repeat(choice(
      seq($._line, /\r?\n/),
      /\r?\n/,
    )),

    _line: $ => seq(
      $._first_word,
      repeat($._further_characters),
    ),

    _first_word: $ => choice(
      $.object,
      $._keyword_candidate,
      $.end,
    ),

    _further_characters: $ => choice(
      $.bzdbvariable,
      $._number,
      $._word,
    ),

    bzdbvariable: $ => token(prec(1, /_[^\s#]+/)),

    end: $ => choice(...END_WORDS.map(capitalize)),

    comment: $ => token(seq('#', /[^\r\n]*/)),

    object: $ => choice(
      alias(
        choice(...KEYWORD_NOT_OBJECT.map(capitalize)),
        $.keyword,
      ),
      choice(
        ...OBJECTS.map(capitalize)
      )
    ),

    // Word and number have underscores and alias to data since they.
    // do the same thing Could potentially remove underscores to have
    // them highlighted differently in the future, if wanted.
    _number: $ => alias(/-?(\d+(\.\d*)?|\.\d+)/, $.value),
    _word: $ => alias(/[^\s#]+/, $.value),

    _single_token_map: $ => choice(
      ...SINGLE_TOKENS.map(capitalize)
    ),

    _keyword_candidate: $ => choice(
      alias($._single_token_map, $.singletoken),
      alias(/[^\s#]+/, $.keyword),
    )
  }
});
