/**
 * @file Highlights keywords in BZFlag map files.
 * @author Loymdayddaud
 * @license MIT
 */

const gap = /\r?\n(?:[ \t]*\r?\n)*[ \t]*/;

const flag_pattern = /[+\-][^\s#]*/;

const suffixed_end_pattern = /[eE][nN][dD](?:[^\s#dD][^\s#]*|[dD](?:[^\s#eE][^\s#]*|[eE](?:[^\s#fF][^\s#]*|[fF][^\s#]+)))/;

export default grammar({
	name: "bzw",

	extras: $ => [/[ \t\r]/, $.comment],

	conflicts: $ => [
		[$.simple_body],
		[$.suffixed_close],
		[$.simple_body, $.suffixed_body],
		[$.end_tail],
		[$.nested_header, $.flag_line],
		[$.nested_header, $.value_line],
		[$.line_gap],
	],

	rules: {
		program: $ => repeat(choice(
			$.block,
			$.line_gap,
		)),

		block: $ => choice(
			prec(4, seq($.header_two, repeat($.nested_item), $.define_close)),
			prec(3, seq($.header_one, repeat($.nested_item), $.plain_close)),
			prec(3, seq($.header_two, repeat($.nested_item), $.plain_close)),
			prec(2, seq($.header_one, $.simple_body, repeat1($.nested_suffixed_block), $.plain_close)),
			prec(1, seq($.header_two, optional($.flat_body), $.plain_close)),
			seq($.header_one, optional($.simple_body), $.plain_close),
			seq($.flag_header, $.plain_close),
		),

		nested_item: $ => seq(optional($.line_gap), choice($.nested_plain_block, $.nested_suffixed_block)),

		nested_plain_block: $ => choice(
			prec(3, seq($.nested_header, $.simple_body, repeat1($.nested_suffixed_block), $.plain_close)),
			prec(2, seq($.nested_header, repeat($.nested_item), $.plain_close)),
			seq($.nested_header, optional($.simple_body), $.plain_close),
		),
		nested_suffixed_block: $ => seq($.nested_header, optional($.suffixed_body), $.suffixed_close),

		simple_body: $ => repeat1(choice($.value_line, $.flag_line)),

		flat_body: $ => seq(
			choice($.value_line, $.prefixed_flag_line),
			repeat(choice($.value_line, $.flag_line)),
		),

		suffixed_body: $ => choice(
			repeat1($.flag_line),
			seq(
				repeat($.flag_line),
				$.value_line,
				repeat($.flag_line),
				optional(seq(
					$.value_line,
					repeat($.flag_line),
					optional(seq(
						$.value_line,
						repeat($.flag_line),
					)),
				)),
			),
		),

		header_one: $ => seq(alias($.word, $.object), $.line_gap),
		header_two: $ => seq(alias($.word, $.object), alias($.word, $.object), $.line_gap),
		flag_header: $ => seq(alias($.flag_word, $.object), repeat(alias($.word, $.value)), $.line_gap),
		nested_header: $ => seq(
			alias($.word, $.object),
			optional(alias($.word, $.object)),
			$.line_gap,
		),

		value_line: $ => choice(
			seq(alias($.flag_word, $.keyword), repeat1(alias($.word, $.value)), $.line_gap),
			seq(alias($.word, $.keyword), repeat1(alias($.word, $.value)), $.line_gap),
		),
		flag_line: $ => choice(
			seq(alias($.flag_word, $.keyword), $.line_gap),
			seq(alias($.word, $.keyword), $.line_gap),
		),
		prefixed_flag_line: $ => seq(alias($.flag_word, $.keyword), $.line_gap),

		plain_close: $ => seq(optional($.line_gap), alias($.plain_end_word, $.end), $.end_tail),
		suffixed_close: $ => seq(optional($.line_gap), alias($.suffixed_end_token, $.end), optional($.line_gap)),
		define_close: $ => seq(optional($.line_gap), alias($.define_end_word, $.end)),

		end_tail: $ => choice(
			token.immediate(/[ \t]*\r?\n/),
			seq(token.immediate(/[ \t]+/), $.comment, token(/\r?\n/)),
			seq(token.immediate(/#/), token(/[^\r\n]*/), token(/\r?\n/)),
			token.immediate(/[ \t]+/),
		),

		line_gap: $ => repeat1(choice(
			token(gap),
			seq($.comment, token(gap)),
		)),

		plain_end_word: $ => token(prec(60, /[eE][nN][dD]/)),
		suffixed_end_token: $ => token(prec(70, suffixed_end_pattern)),
		define_end_word: $ => token(prec(80, /[eE][nN][dD][dD][eE][fF]/)),
		flag_word: $ => token(prec(20, flag_pattern)),
		word: $ => /[^\s#]+/,
		comment: $ => token(seq('#', /[^\r\n]*/)),
	}
});
