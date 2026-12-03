import 'dart:io';

import 'package:flutter_loom_cli/flutter_loom_cli.dart';

Future<void> main(List<String> args) async {
  exitCode = await runCli(args);
}
