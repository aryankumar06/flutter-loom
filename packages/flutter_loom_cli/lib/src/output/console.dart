import 'dart:io';

/// Callback used to read a single line of confirmation input.
typedef PromptReader = String? Function();

/// Handles clean terminal formatting, diagnostics routing, and confirmation prompts.
class Console {
  /// Creates a [Console] bound to [out] and [err] sinks.
  Console({
    StringSink? out,
    StringSink? err,
    bool? enableAnsi,
    bool? interactive,
    PromptReader? readLine,
  })  : _out = out ?? stdout,
        _err = err ?? stderr,
        _useAnsi = enableAnsi ??
            (identical(out ?? stdout, stdout) &&
                stdout.hasTerminal &&
                stdout.supportsAnsiEscapes &&
                !Platform.environment.containsKey('NO_COLOR')),
        _interactive = interactive ?? stdin.hasTerminal,
        _readLine = readLine ?? stdin.readLineSync;

  final StringSink _out;
  final StringSink _err;
  final bool _useAnsi;
  final bool _interactive;
  final PromptReader _readLine;

  /// Whether standard input supports interactive prompts.
  bool get isInteractive => _interactive;

  /// Writes [message] followed by a newline to standard output.
  void writeln([String message = '']) => _out.writeln(message);

  /// Writes a red-styled error [message] to standard error.
  void error(String message) {
    _err.writeln(_style(message, '31'));
  }

  /// Writes supplementary unstyled diagnostic detail to standard error.
  void errorDetail(String message) {
    _err.writeln(message);
  }

  /// Writes a warning [message] to standard error.
  void warn(String message) {
    _err.writeln(_style('Warning: $message', '33'));
  }

  /// Writes an informational [message] to standard output.
  void info(String message) {
    _out.writeln(message);
  }

  /// Writes a highlighted section [title] to standard output.
  void header(String title) {
    _out.writeln(_style(title, '1;36'));
  }

  /// Writes a green-styled success [message] to standard output.
  void success(String message) {
    _out.writeln(_style(message, '1;32'));
  }

  /// Writes a formatted step progress line `[index/total] message`.
  void step(int index, int total, String message) {
    final prefix = _style('[$index/$total]', '36');
    _out.writeln('$prefix $message');
  }

  /// Prompts the user for yes/no confirmation for [question].
  ///
  /// Returns `false` immediately when [isInteractive] is `false` so
  /// non-interactive runs never block waiting for input.
  bool confirm(String question, {bool defaultYes = false}) {
    if (!_interactive) {
      return false;
    }
    final suffix = defaultYes ? '[Y/n]' : '[y/N]';
    if (identical(_out, stdout)) {
      stdout.write('$question $suffix ');
    } else {
      _out.writeln('$question $suffix');
    }
    final answer = _readLine()?.trim().toLowerCase() ?? '';
    if (answer.isEmpty) return defaultYes;
    return answer == 'y' || answer == 'yes';
  }

  String _style(String text, String ansiCode) {
    if (!_useAnsi) return text;
    return '\x1B[${ansiCode}m$text\x1B[0m';
  }
}
