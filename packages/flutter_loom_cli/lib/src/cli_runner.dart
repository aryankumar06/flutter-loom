import 'dart:io';

import 'package:args/command_runner.dart';

import 'commands/add_command.dart';
import 'commands/info_command.dart';
import 'commands/list_command.dart';
import 'config/cli_config.dart';
import 'installer/component_installer.dart';
import 'installer/dependency_manager.dart';
import 'installer/file_manager.dart';
import 'output/console.dart';
import 'project/flutter_project.dart';
import 'registry/registry_client.dart';
import 'registry/registry_models.dart';
import 'security/checksum_verifier.dart';
import 'security/path_validator.dart';

/// Resolves [CliConfig] for a command invocation.
typedef ConfigResolver = CliConfig Function({
  String? cliRegistry,
  String? workingDirectory,
});

/// Creates a [RegistryClient] from resolved [config].
typedef RegistryClientFactory = RegistryClient Function(CliConfig config);

/// Runs the Flutter Loom CLI cleanly in-process or from `bin/flutter_loom.dart`
/// and returns a POSIX exit code without calling `exit()`.
Future<int> runCli(
  List<String> args, {
  Console? console,
  String? workingDirectory,
  Map<String, String>? environment,
  RegistryClientFactory? clientFactory,
  PubGetRunner? pubGetRunner,
}) async {
  final out = console ?? Console();
  final cwd = workingDirectory ?? Directory.current.path;
  final env = environment ?? Platform.environment;

  CliConfig resolveConfig({String? cliRegistry, String? workingDirectory}) =>
      CliConfig.resolve(
        cliRegistry: cliRegistry,
        workingDirectory: workingDirectory ?? cwd,
        environment: env,
      );

  RegistryClient createClient(CliConfig cfg) => clientFactory != null
      ? clientFactory(cfg)
      : RegistryClient(baseUri: cfg.registryUri, timeout: cfg.httpTimeout);

  final runner = _FlutterLoomCommandRunner(
    console: out,
    configResolver: resolveConfig,
    clientFactory: createClient,
    workingDirectory: cwd,
    pubGetRunner: pubGetRunner,
  );

  try {
    final code = await runner.run(args);
    return code ?? 0;
  } on UsageException catch (e) {
    out.error(e.message);
    out.errorDetail(e.usage);
    return 64;
  } on CliConfigException catch (e) {
    out.error('Configuration error: ${e.message}');
    return 78;
  } on FlutterProjectException catch (e) {
    out.error(e.message);
    return 78;
  } on SdkCompatibilityException catch (e) {
    out.error(e.message);
    return 1;
  } on ComponentNotFoundException catch (e) {
    out.error(e.toString());
    return 1;
  } on VersionNotFoundException catch (e) {
    out.error(e.toString());
    return 1;
  } on DependencyConflictException catch (e) {
    out.error(e.message);
    return 1;
  } on FileConflictException catch (e) {
    out.error(e.toString());
    return 1;
  } on InstallationCanceledException catch (e) {
    out.warn(e.toString());
    return 1;
  } on ChecksumMismatchException catch (e) {
    out.error('Security check failed: ${e.toString()}');
    return 65;
  } on ChecksumFormatException catch (e) {
    out.error('Security check failed: ${e.message}');
    return 65;
  } on SecurityPathException catch (e) {
    out.error('Security check failed: ${e.message}');
    return 65;
  } on RegistryFormatException catch (e) {
    out.error('Registry format error: ${e.message}');
    return 65;
  } on RegistryHttpException catch (e) {
    out.error('Registry request failed: ${e.toString()}');
    return 1;
  } on RegistryNetworkException catch (e) {
    out.error(e.message);
    return 1;
  } on PubGetFailedException catch (e) {
    out.error(e.toString());
    return 1;
  }
}

class _FlutterLoomCommandRunner extends CommandRunner<int> {
  _FlutterLoomCommandRunner({
    required this.console,
    required ConfigResolver configResolver,
    required RegistryClientFactory clientFactory,
    required String workingDirectory,
    PubGetRunner? pubGetRunner,
  }) : super(
          'flutter_loom',
          'Discover and install UI components from the Flutter Loom registry.',
        ) {
    argParser
      ..addFlag(
        'version',
        negatable: false,
        help: 'Print the CLI version.',
      )
      ..addOption(
        'registry',
        help: 'Override registry base URL (e.g. http://localhost:3000/r).',
      );

    addCommand(
      AddCommand(
        console: console,
        configResolver: configResolver,
        clientFactory: clientFactory,
        workingDirectory: workingDirectory,
        pubGetRunner: pubGetRunner,
      ),
    );
    addCommand(
      ListCommand(
        console: console,
        configResolver: configResolver,
        clientFactory: clientFactory,
      ),
    );
    addCommand(
      InfoCommand(
        console: console,
        configResolver: configResolver,
        clientFactory: clientFactory,
      ),
    );
  }

  final Console console;

  @override
  void printUsage() {
    console.writeln(usage);
  }

  @override
  Future<int?> run(Iterable<String> args) async {
    final argList = args.toList();
    final parsed = parse(argList);
    if (parsed.flag('version')) {
      console.writeln('flutter_loom_cli $cliVersion');
      return 0;
    }
    return await runCommand(parsed);
  }
}
