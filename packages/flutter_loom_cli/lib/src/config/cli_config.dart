import 'dart:convert';
import 'dart:io';

import 'package:path/path.dart' as p;

/// Version of the `flutter_loom_cli` package.
const String cliVersion = '0.1.1';

/// Official production registry base URL.
const String defaultRegistryUrl = 'https://flutterloom.in/r';

/// Environment variable overriding the registry base URL.
const String registryEnvVar = 'FLUTTER_LOOM_REGISTRY';

/// File name for project-level or user-level CLI configuration.
const String localConfigFileName = '.flutter_loom.json';

/// Exception thrown when CLI configuration files or registry URLs are invalid.
class CliConfigException implements Exception {
  /// Creates a configuration error with [message].
  CliConfigException(this.message);

  /// Human-readable description of the configuration failure.
  final String message;

  @override
  String toString() => message;
}

/// Runtime configuration resolved from CLI flags, environment, config files, and defaults.
class CliConfig {
  /// Creates a resolved CLI configuration instance.
  const CliConfig({
    required this.registryUri,
    this.httpTimeout = const Duration(seconds: 20),
    this.configSource = 'default',
  });

  /// Normalized base URI of the Flutter Loom registry.
  final Uri registryUri;

  /// Timeout applied to outbound HTTP registry requests.
  final Duration httpTimeout;

  /// Description of which override or default supplied [registryUri].
  final String configSource;

  /// Resolves CLI configuration in precedence order:
  /// 1. `--registry` CLI flag
  /// 2. `FLUTTER_LOOM_REGISTRY` environment variable
  /// 3. Project `.flutter_loom.json` (`registryUrl`)
  /// 4. User `~/.flutter_loom/config.json` (`registryUrl`)
  /// 5. Default `https://flutterloom.in/r`
  static CliConfig resolve({
    String? cliRegistry,
    Map<String, String>? environment,
    String? workingDirectory,
    Duration httpTimeout = const Duration(seconds: 20),
  }) {
    final env = environment ?? Platform.environment;
    final cwd = workingDirectory ?? Directory.current.path;

    if (cliRegistry != null && cliRegistry.trim().isNotEmpty) {
      return CliConfig(
        registryUri: _parseRegistryUri(cliRegistry.trim()),
        httpTimeout: httpTimeout,
        configSource: '--registry flag',
      );
    }

    final envValue = env[registryEnvVar];
    if (envValue != null && envValue.trim().isNotEmpty) {
      return CliConfig(
        registryUri: _parseRegistryUri(envValue.trim()),
        httpTimeout: httpTimeout,
        configSource: 'environment ($registryEnvVar)',
      );
    }

    final localConfig = File(p.join(cwd, localConfigFileName));
    final fromLocal = _readRegistryFromConfigFile(localConfig);
    if (fromLocal != null) {
      return CliConfig(
        registryUri: _parseRegistryUri(fromLocal),
        httpTimeout: httpTimeout,
        configSource: localConfig.path,
      );
    }

    final home = env['HOME'] ?? env['USERPROFILE'];
    if (home != null && home.isNotEmpty) {
      final userConfig = File(p.join(home, '.flutter_loom', 'config.json'));
      final fromUser = _readRegistryFromConfigFile(userConfig);
      if (fromUser != null) {
        return CliConfig(
          registryUri: _parseRegistryUri(fromUser),
          httpTimeout: httpTimeout,
          configSource: userConfig.path,
        );
      }
    }

    return CliConfig(
      registryUri: _parseRegistryUri(defaultRegistryUrl),
      httpTimeout: httpTimeout,
      configSource: 'default',
    );
  }

  static String? _readRegistryFromConfigFile(File file) {
    if (!file.existsSync()) return null;
    try {
      final decoded = jsonDecode(file.readAsStringSync());
      if (decoded is! Map<String, dynamic>) {
        throw CliConfigException(
          'Invalid CLI config file ${file.path}: expected a JSON object.',
        );
      }
      final url = decoded['registryUrl'];
      if (url == null) return null;
      if (url is! String || url.trim().isEmpty) {
        throw CliConfigException(
          'Invalid "registryUrl" inside ${file.path}.',
        );
      }
      return url.trim();
    } on FormatException catch (e) {
      throw CliConfigException('Invalid JSON in ${file.path}: ${e.message}');
    }
  }

  static Uri _parseRegistryUri(String raw) {
    final normalized =
        raw.endsWith('/') ? raw.substring(0, raw.length - 1) : raw;
    final uri = Uri.tryParse(normalized);
    if (uri == null ||
        !uri.hasScheme ||
        (uri.scheme != 'http' && uri.scheme != 'https') ||
        uri.host.isEmpty) {
      throw CliConfigException(
        'Invalid registry URL "$raw". Expected an http:// or https:// URL.',
      );
    }
    return uri;
  }
}
