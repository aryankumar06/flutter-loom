import 'dart:math' as math;
import 'dart:ui' show lerpDouble;

import 'package:flutter/material.dart';
import 'package:flutter/physics.dart';

/// Signature for customizing visual styling of [GooeyInput].
class GooeyInputStyle {
  /// Creates a style configuration for [GooeyInput].
  const GooeyInputStyle({
    this.backgroundColor,
    this.foregroundColor,
    this.hintColor,
    this.borderColor,
    this.shadowColor,
    this.textStyle,
    this.hintStyle,
    this.borderWidth = 1.0,
    this.elevation = 6.0,
  });

  /// Fill color of both the search pill and the detached icon bubble.
  final Color? backgroundColor;

  /// Color applied to typed text, cursor, and default icons.
  final Color? foregroundColor;

  /// Color applied to the [GooeyInput.placeholder] text.
  final Color? hintColor;

  /// Optional hairline stroke painted around the liquid surface.
  final Color? borderColor;

  /// Ambient shadow color rendered beneath the gooey pill.
  final Color? shadowColor;

  /// Optional override for the search input text style.
  final TextStyle? textStyle;

  /// Optional override for the placeholder hint text style.
  final TextStyle? hintStyle;

  /// Width of the optional hairline border in logical pixels.
  final double borderWidth;

  /// Shadow blur elevation beneath the surface.
  final double elevation;
}

/// Expandable gooey search pill that detaches a circular search icon bubble
/// using spring physics and a real-time [CustomPainter] liquid metaball bridge.
class GooeyInput extends StatefulWidget {
  /// Creates a reusable [GooeyInput] search control.
  const GooeyInput({
    super.key,
    this.placeholder = 'Type to search...',
    this.collapsedWidth = 118,
    this.expandedWidth = 220,
    this.expandedOffset = 50,
    this.height = 42,
    this.gooeyIntensity = 1.0,
    this.value,
    this.initialValue = '',
    this.controller,
    this.focusNode,
    this.onValueChanged,
    this.onSubmitted,
    this.onOpenChanged,
    this.enabled = true,
    this.showClearButton = true,
    this.autoFocusOnExpand = true,
    this.textInputAction = TextInputAction.search,
    this.leadingIcon,
    this.style = const GooeyInputStyle(),
  })  : assert(collapsedWidth > 0, 'collapsedWidth must be positive'),
        assert(expandedWidth >= collapsedWidth,
            'expandedWidth must be >= collapsedWidth'),
        assert(expandedOffset >= 0, 'expandedOffset must be non-negative'),
        assert(height > 0, 'height must be positive'),
        assert(gooeyIntensity >= 0, 'gooeyIntensity must be non-negative');

  /// Hint text shown in both collapsed and expanded states.
  final String placeholder;

  /// Width of the collapsed search pill in logical pixels.
  final double collapsedWidth;

  /// Width of the expanded input pill (excluding the detached bubble).
  final double expandedWidth;

  /// Horizontal distance between the left edge and the expanded pill's left edge.
  final double expandedOffset;

  /// Shared height of the pill and diameter of the detached circular bubble.
  final double height;

  /// Multiplier (`0.0` to `2.0+`) controlling the liquid neck stretch span.
  final double gooeyIntensity;

  /// Controlled search text value. When non-null, callers manage updates via [onValueChanged].
  final String? value;

  /// Initial search text used when [controller] and [value] are both omitted.
  final String initialValue;

  /// Optional external [TextEditingController].
  final TextEditingController? controller;

  /// Optional external [FocusNode] for the text input.
  final FocusNode? focusNode;

  /// Called whenever the query string changes.
  final ValueChanged<String>? onValueChanged;

  /// Called when the user submits the search action on the keyboard.
  final ValueChanged<String>? onSubmitted;

  /// Called whenever the expanded/collapsed state changes.
  final ValueChanged<bool>? onOpenChanged;

  /// Whether user interaction and text entry are enabled.
  final bool enabled;

  /// Whether to show a quick clear button inside the expanded pill when non-empty.
  final bool showClearButton;

  /// Whether expanding automatically focuses the search [TextField].
  final bool autoFocusOnExpand;

  /// Keyboard action button displayed while typing.
  final TextInputAction textInputAction;

  /// Optional replacement for the default magnifying-glass icon.
  final Widget? leadingIcon;

  /// Surface, typography, and border customization options.
  final GooeyInputStyle style;

  @override
  State<GooeyInput> createState() => _GooeyInputState();
}

class _GooeyInputState extends State<GooeyInput>
    with SingleTickerProviderStateMixin {
  static const SpringDescription _spring = SpringDescription(
    mass: 1.0,
    stiffness: 270.0,
    damping: 22.0,
  );

  late final AnimationController _animController;
  TextEditingController? _internalController;
  FocusNode? _internalFocusNode;
  bool _isExpanded = false;
  bool _syncingText = false;

  TextEditingController get _effectiveController =>
      widget.controller ?? _internalController!;

  FocusNode get _effectiveFocusNode => widget.focusNode ?? _internalFocusNode!;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController.unbounded(
      vsync: this,
      value: 0.0,
    );
    if (widget.controller == null) {
      _internalController = TextEditingController(
        text: widget.value ?? widget.initialValue,
      );
    } else if (widget.value != null &&
        widget.controller!.text != widget.value) {
      widget.controller!.text = widget.value!;
    }

    if (widget.focusNode == null) {
      _internalFocusNode = FocusNode();
    }

    _effectiveController.addListener(_handleControllerChanged);
    _effectiveFocusNode.addListener(_handleFocusChanged);
  }

  @override
  void didUpdateWidget(covariant GooeyInput oldWidget) {
    super.didUpdateWidget(oldWidget);

    if (oldWidget.controller != widget.controller) {
      oldWidget.controller?.removeListener(_handleControllerChanged);
      if (widget.controller == null) {
        _internalController ??= TextEditingController(
          text: widget.value ?? oldWidget.controller?.text ?? '',
        );
      }
      _effectiveController.addListener(_handleControllerChanged);
    }

    if (oldWidget.focusNode != widget.focusNode) {
      oldWidget.focusNode?.removeListener(_handleFocusChanged);
      _internalFocusNode ??= widget.focusNode == null ? FocusNode() : null;
      _effectiveFocusNode.addListener(_handleFocusChanged);
    }

    if (widget.value != null && _effectiveController.text != widget.value) {
      _syncingText = true;
      _effectiveController.value = TextEditingValue(
        text: widget.value!,
        selection: TextSelection.collapsed(offset: widget.value!.length),
      );
      _syncingText = false;
    }

    if (!widget.enabled && _isExpanded) {
      _setExpanded(false, clearText: false);
    }
  }

  @override
  void dispose() {
    _effectiveController.removeListener(_handleControllerChanged);
    _effectiveFocusNode.removeListener(_handleFocusChanged);
    _internalController?.dispose();
    _internalFocusNode?.dispose();
    _animController.dispose();
    super.dispose();
  }

  void _handleControllerChanged() {
    if (_syncingText) return;
    if (mounted) {
      setState(() {});
    }
    widget.onValueChanged?.call(_effectiveController.text);
  }

  void _handleFocusChanged() {
    if (!_effectiveFocusNode.hasFocus &&
        _isExpanded &&
        _effectiveController.text.isEmpty) {
      _setExpanded(false, clearText: false);
    }
  }

  void _setExpanded(bool expand, {bool clearText = true}) {
    if (_isExpanded == expand) return;

    setState(() {
      _isExpanded = expand;
    });
    widget.onOpenChanged?.call(expand);

    final target = expand ? 1.0 : 0.0;
    final simulation = SpringSimulation(
      _spring,
      _animController.value,
      target,
      _animController.velocity,
    );
    _animController.animateWith(simulation);

    if (expand) {
      if (widget.autoFocusOnExpand) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          if (mounted && _isExpanded) {
            _effectiveFocusNode.requestFocus();
          }
        });
      }
    } else {
      _effectiveFocusNode.unfocus();
      if (clearText && _effectiveController.text.isNotEmpty) {
        _effectiveController.clear();
      }
    }
  }

  void _handleExpandTap() {
    if (!widget.enabled) return;
    if (!_isExpanded) {
      _setExpanded(true);
    } else if (!_effectiveFocusNode.hasFocus) {
      _effectiveFocusNode.requestFocus();
    }
  }

  void _handleBubbleTap() {
    if (!widget.enabled) return;
    if (_isExpanded && _effectiveController.text.isEmpty) {
      _setExpanded(false);
    } else if (_isExpanded) {
      widget.onSubmitted?.call(_effectiveController.text);
      _effectiveFocusNode.requestFocus();
    } else {
      _setExpanded(true);
    }
  }

  void _handleTapOutside(PointerDownEvent event) {
    if (_isExpanded && _effectiveController.text.isEmpty) {
      _setExpanded(false);
    } else if (_effectiveFocusNode.hasFocus) {
      _effectiveFocusNode.unfocus();
    }
  }

  void _clearQuery() {
    _effectiveController.clear();
    _effectiveFocusNode.requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final scheme = theme.colorScheme;
    final isDark = theme.brightness == Brightness.dark;

    final fillColor = widget.style.backgroundColor ??
        (isDark ? const Color(0xFFF6F7F9) : const Color(0xFF0D1726));
    final fgColor = widget.style.foregroundColor ??
        (isDark ? const Color(0xFF0D1726) : const Color(0xFFF6F7F9));
    final hintColor = widget.style.hintColor ??
        fgColor.withValues(alpha: _isExpanded ? 0.52 : 0.78);
    final borderColor = widget.style.borderColor ??
        scheme.outline.withValues(alpha: isDark ? 0.22 : 0.16);
    final shadowColor = widget.style.shadowColor ??
        Colors.black.withValues(alpha: isDark ? 0.34 : 0.14);

    final totalExpandedWidth = widget.expandedOffset + widget.expandedWidth;
    final maxWidth = math.max(widget.collapsedWidth, totalExpandedWidth);

    final searchGlyph = widget.leadingIcon ??
        Icon(
          Icons.search_rounded,
          size: math.min(18, widget.height * 0.44),
          color: fgColor,
        );

    final effectiveTextStyle = (widget.style.textStyle ??
            theme.textTheme.bodyMedium?.copyWith(
              fontSize: 14,
              fontWeight: FontWeight.w500,
            ) ??
            const TextStyle(fontSize: 14, fontWeight: FontWeight.w500))
        .copyWith(color: fgColor);

    final effectiveHintStyle = (widget.style.hintStyle ??
            theme.textTheme.bodyMedium?.copyWith(
              fontSize: 14,
              fontWeight: FontWeight.w500,
            ) ??
            const TextStyle(fontSize: 14, fontWeight: FontWeight.w500))
        .copyWith(color: hintColor);

    return TapRegion(
      onTapOutside: _handleTapOutside,
      child: Opacity(
        opacity: widget.enabled ? 1.0 : 0.52,
        child: AnimatedBuilder(
          animation: _animController,
          builder: (context, child) {
            final t = _animController.value;
            final clampedT = t.clamp(0.0, 1.0);
            final currentOffset = lerpDouble(0, widget.expandedOffset, t)!
                .clamp(0.0, double.infinity);
            final currentPillWidth =
                lerpDouble(widget.collapsedWidth, widget.expandedWidth, t)!
                    .clamp(widget.height, widget.expandedWidth + 24);

            // Center control cleanly while keeping expanded alignment predictable.
            final collapsedLead = (maxWidth - widget.collapsedWidth) / 2;
            final pillLeft = lerpDouble(
              collapsedLead,
              currentOffset,
              clampedT,
            )!;
            final bubbleLeft = lerpDouble(
              collapsedLead,
              0.0,
              clampedT,
            )!;
            final bubbleScale =
                const Interval(0.05, 0.92, curve: Curves.easeOutBack)
                    .transform(clampedT)
                    .clamp(0.0, 1.15);

            return Semantics(
              container: true,
              label: 'Gooey search input',
              textField: _isExpanded,
              button: !_isExpanded,
              child: SizedBox(
                width: maxWidth,
                height: widget.height,
                child: Stack(
                  clipBehavior: Clip.none,
                  alignment: Alignment.centerLeft,
                  children: [
                    Positioned.fill(
                      child: CustomPaint(
                        painter: _GooeySurfacePainter(
                          pillLeft: pillLeft,
                          pillWidth: currentPillWidth,
                          bubbleLeft: bubbleLeft,
                          bubbleSize: widget.height,
                          bubbleScale: bubbleScale,
                          progress: clampedT,
                          gooeyIntensity: widget.gooeyIntensity,
                          fillColor: fillColor,
                          borderColor: borderColor,
                          borderWidth: widget.style.borderWidth,
                          shadowColor: shadowColor,
                          elevation: widget.style.elevation,
                        ),
                      ),
                    ),
                    // Interactive main pill surface + search TextField
                    Positioned(
                      left: pillLeft,
                      top: 0,
                      width: currentPillWidth,
                      height: widget.height,
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTap: _handleExpandTap,
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 14),
                          child: Row(
                            children: [
                              if (!_isExpanded && clampedT < 0.35) ...[
                                Opacity(
                                  opacity:
                                      (1.0 - clampedT / 0.35).clamp(0.0, 1.0),
                                  child: searchGlyph,
                                ),
                                const SizedBox(width: 8),
                              ],
                              Expanded(
                                child: IgnorePointer(
                                  ignoring: !_isExpanded,
                                  child: TextField(
                                    controller: _effectiveController,
                                    focusNode: _effectiveFocusNode,
                                    enabled: widget.enabled && _isExpanded,
                                    textInputAction: widget.textInputAction,
                                    cursorColor: fgColor,
                                    style: effectiveTextStyle,
                                    onSubmitted: widget.onSubmitted,
                                    decoration: InputDecoration(
                                      isDense: true,
                                      border: InputBorder.none,
                                      enabledBorder: InputBorder.none,
                                      focusedBorder: InputBorder.none,
                                      disabledBorder: InputBorder.none,
                                      contentPadding: EdgeInsets.zero,
                                      hintText: widget.placeholder,
                                      hintStyle: effectiveHintStyle,
                                    ),
                                  ),
                                ),
                              ),
                              if (_isExpanded &&
                                  widget.showClearButton &&
                                  _effectiveController.text.isNotEmpty)
                                Padding(
                                  padding: const EdgeInsets.only(left: 6),
                                  child: InkResponse(
                                    key: const ValueKey('gooey_input_clear'),
                                    onTap: _clearQuery,
                                    radius: 14,
                                    child: Icon(
                                      Icons.close_rounded,
                                      size: 16,
                                      color: fgColor.withValues(alpha: 0.72),
                                    ),
                                  ),
                                ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    // Detached left icon bubble
                    if (bubbleScale > 0.04)
                      Positioned(
                        left: bubbleLeft,
                        top: 0,
                        width: widget.height,
                        height: widget.height,
                        child: Transform.scale(
                          scale: bubbleScale,
                          child: Opacity(
                            opacity: clampedT.clamp(0.0, 1.0),
                            child: GestureDetector(
                              key: const ValueKey('gooey_input_bubble'),
                              behavior: HitTestBehavior.opaque,
                              onTap: _handleBubbleTap,
                              child: Center(child: searchGlyph),
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _GooeySurfacePainter extends CustomPainter {
  const _GooeySurfacePainter({
    required this.pillLeft,
    required this.pillWidth,
    required this.bubbleLeft,
    required this.bubbleSize,
    required this.bubbleScale,
    required this.progress,
    required this.gooeyIntensity,
    required this.fillColor,
    required this.borderColor,
    required this.borderWidth,
    required this.shadowColor,
    required this.elevation,
  });

  final double pillLeft;
  final double pillWidth;
  final double bubbleLeft;
  final double bubbleSize;
  final double bubbleScale;
  final double progress;
  final double gooeyIntensity;
  final Color fillColor;
  final Color borderColor;
  final double borderWidth;
  final Color shadowColor;
  final double elevation;

  @override
  void paint(Canvas canvas, Size size) {
    final radius = bubbleSize / 2;
    final cy = size.height / 2;

    final pillRect = Rect.fromLTWH(pillLeft, 0, pillWidth, bubbleSize);
    final pillRRect =
        RRect.fromRectAndRadius(pillRect, Radius.circular(radius));

    final r1 = radius * bubbleScale.clamp(0.0, 1.0);
    final cx1 = bubbleLeft + radius;
    final cx2 = pillLeft + radius;
    final gap = cx2 - cx1;

    final path = Path()..addRRect(pillRRect);

    if (r1 > 1.0) {
      final bubbleOval = Rect.fromCircle(center: Offset(cx1, cy), radius: r1);
      final bubblePath = Path()..addOval(bubbleOval);

      // Compute smooth liquid metaball neck connecting detached bubble and pill cap
      // while separation distance is within the gooey stretch envelope.
      final maxNeckSpan = bubbleSize * (0.95 + 0.35 * gooeyIntensity);
      if (gooeyIntensity > 0 && gap > 0.5 && gap < maxNeckSpan) {
        final stretch = 1.0 - (gap / maxNeckSpan).clamp(0.0, 1.0);
        final neckStrength = math.pow(stretch, 0.72).toDouble();
        if (neckStrength > 0.04) {
          final handleY1 = r1 * (0.58 + 0.28 * neckStrength);
          final handleY2 = radius * (0.58 + 0.28 * neckStrength);
          final waistY = radius * (0.14 + 0.52 * neckStrength);
          final midX = (cx1 + cx2) / 2;

          final bridgePath = Path()
            ..moveTo(cx1, cy - handleY1)
            ..quadraticBezierTo(midX, cy - waistY, cx2, cy - handleY2)
            ..lineTo(cx2, cy + handleY2)
            ..quadraticBezierTo(midX, cy + waistY, cx1, cy + handleY1)
            ..close();

          final combined = Path.combine(
            PathOperation.union,
            Path.combine(PathOperation.union, path, bubblePath),
            bridgePath,
          );
          _drawUnifiedShape(canvas, combined);
          return;
        }
      }

      final separated = Path.combine(PathOperation.union, path, bubblePath);
      _drawUnifiedShape(canvas, separated);
      return;
    }

    _drawUnifiedShape(canvas, path);
  }

  void _drawUnifiedShape(Canvas canvas, Path shape) {
    if (elevation > 0) {
      final shadowPaint = Paint()
        ..color = shadowColor
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, elevation);
      canvas.drawPath(shape.shift(const Offset(0, 2)), shadowPaint);
    }

    final fillPaint = Paint()
      ..color = fillColor
      ..style = PaintingStyle.fill;
    canvas.drawPath(shape, fillPaint);

    if (borderWidth > 0 && borderColor.a > 0) {
      final strokePaint = Paint()
        ..color = borderColor
        ..style = PaintingStyle.stroke
        ..strokeWidth = borderWidth;
      canvas.drawPath(shape, strokePaint);
    }
  }

  @override
  bool shouldRepaint(covariant _GooeySurfacePainter oldDelegate) {
    return pillLeft != oldDelegate.pillLeft ||
        pillWidth != oldDelegate.pillWidth ||
        bubbleLeft != oldDelegate.bubbleLeft ||
        bubbleScale != oldDelegate.bubbleScale ||
        progress != oldDelegate.progress ||
        gooeyIntensity != oldDelegate.gooeyIntensity ||
        fillColor != oldDelegate.fillColor ||
        borderColor != oldDelegate.borderColor ||
        shadowColor != oldDelegate.shadowColor;
  }
}
