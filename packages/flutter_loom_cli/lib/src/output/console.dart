import 'dart:io';

typedef PromptReader = String? Function();

/// Handles clean terminal formatting, diagnostics routing, and confirmation prompts.
class Console {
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

  bool get isInteractive => _interactive;

  void writeln([String message = '']) => _out.writeln(message);

  void error(String message) {
    _err.writeln(_style(message, '31'));
  }

  void errorDetail(String message) {
    _err.writeln(message);
  }

  void warn(String message) {
    _err.writeln(_style('Warning: $message', '33'));
  }

  void info(String message) {
    _out.writeln(message);
  }

  void header(String title) {
    _out.writeln(_style(title, '1;36'));
  }

  void success(String message) {
    _out.writeln(_style(message, '1;32'));
  }

  void step(int index, int total, String message) {
    final prefix = _style('[$index/$total]', '36');
    _out.writeln('$prefix $message');
  }

  /// Prompts the user for y/N confirmation.
  /// Returns `false` immediately in non-interactive sessions so automation never hangs.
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
