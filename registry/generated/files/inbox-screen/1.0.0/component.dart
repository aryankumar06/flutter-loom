import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Summary model representing a chat thread or outgoing pending request in [InboxScreen].
@immutable
class InboxConversation {
  const InboxConversation({
    required this.id,
    required this.peerId,
    required this.peerName,
    required this.peerHandle,
    required this.lastMessageSnippet,
    required this.lastActiveTime,
    this.peerAvatarUrl,
    this.peerAvatarInitials,
    this.peerGradientColors = const [Color(0xFF6B00EB), Color(0xFF0070EB)],
    this.unreadCount = 0,
    this.messageCount = 0,
    this.isOnline = false,
    this.isPending = false,
    this.isVerified = false,
    this.isUnsent = false,
  });

  final String id;
  final String peerId;
  final String peerName;
  final String peerHandle;
  final String? peerAvatarUrl;
  final String? peerAvatarInitials;
  final List<Color> peerGradientColors;
  final String lastMessageSnippet;
  final String lastActiveTime;
  final int unreadCount;
  final int messageCount;
  final bool isOnline;
  final bool isPending;
  final bool isVerified;
  final bool isUnsent;

  String get resolvedInitials {
    final explicit = peerAvatarInitials?.trim();
    if (explicit != null && explicit.isNotEmpty) return explicit;
    final parts = peerName
        .trim()
        .split(RegExp(r'\s+'))
        .where((part) => part.isNotEmpty)
        .toList();
    if (parts.isEmpty) return '?';
    if (parts.length == 1) return parts.first[0].toUpperCase();
    return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
  }

  String get resolvedFirstName {
    final trimmed = peerName.trim();
    if (trimmed.isEmpty) return 'Peer';
    return trimmed.split(RegExp(r'\s+')).first;
  }
}

/// Model representing an incoming connection or meet-up request in [InboxScreen].
@immutable
class InboxRequestItem {
  const InboxRequestItem({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.senderHandle,
    this.senderAvatarUrl,
    this.kind = 'connect',
    this.spotName,
    this.senderGradientColors = const [Color(0xFF78A3AD), Color(0xFF6B00EB)],
    this.isVerified = false,
  });

  final String id;
  final String senderId;
  final String senderName;
  final String senderHandle;
  final String? senderAvatarUrl;
  final String kind;
  final String? spotName;
  final List<Color> senderGradientColors;
  final bool isVerified;
}

/// Model for a selectable connection shown inside the compose bottom sheet.
@immutable
class InboxContact {
  const InboxContact({
    required this.id,
    required this.displayName,
    required this.username,
    this.avatarUrl,
    this.gradientColors = const [Color(0xFF6B00EB), Color(0xFF48CBE4)],
    this.isVerified = false,
  });

  final String id;
  final String displayName;
  final String username;
  final String? avatarUrl;
  final List<Color> gradientColors;
  final bool isVerified;
}

/// Visual tokens for [InboxScreen] supporting dark obsidian and crisp light presets.
@immutable
class InboxScreenTheme {
  const InboxScreenTheme({
    required this.backgroundColor,
    required this.surfaceColor,
    required this.surfaceElevatedColor,
    required this.borderColor,
    required this.accentColor,
    required this.accentForegroundColor,
    required this.brandColor,
    required this.verifiedBadgeColor,
    required this.onlineIndicatorColor,
    required this.textPrimary,
    required this.textSecondary,
    required this.textMuted,
    required this.heroGradientColors,
    required this.overlayStyle,
  });

  factory InboxScreenTheme.obsidian() => const InboxScreenTheme(
        backgroundColor: Color(0xFF050608),
        surfaceColor: Color(0xFF151618),
        surfaceElevatedColor: Color(0xFF1F2026),
        borderColor: Color(0xFF232429),
        accentColor: Color(0xFFD7FF64),
        accentForegroundColor: Color(0xFF0B0B10),
        brandColor: Color(0xFF6B00EB),
        verifiedBadgeColor: Color(0xFFFF2D55),
        onlineIndicatorColor: Color(0xFF22C55E),
        textPrimary: Colors.white,
        textSecondary: Color(0xFF989BA8),
        textMuted: Color(0xFF7B7E8C),
        heroGradientColors: [
          Color(0xFF78A3AD),
          Color(0xFF7D78A8),
          Color(0xFF9790BA),
          Color(0xFFA9ABB8),
        ],
        overlayStyle: SystemUiOverlayStyle.light,
      );

  factory InboxScreenTheme.light() => const InboxScreenTheme(
        backgroundColor: Color(0xFFF6F7F5),
        surfaceColor: Colors.white,
        surfaceElevatedColor: Color(0xFFECEEF3),
        borderColor: Color(0xFFDFE3EC),
        accentColor: Color(0xFF083DA9),
        accentForegroundColor: Colors.white,
        brandColor: Color(0xFF083DA9),
        verifiedBadgeColor: Color(0xFFFF2D55),
        onlineIndicatorColor: Color(0xFF16A34A),
        textPrimary: Color(0xFF101828),
        textSecondary: Color(0xFF475467),
        textMuted: Color(0xFF667085),
        heroGradientColors: [
          Color(0xFF072C79),
          Color(0xFF0E45A6),
          Color(0xFF2E6AD0),
          Color(0xFF6C9AE6),
        ],
        overlayStyle: SystemUiOverlayStyle.light,
      );

  final Color backgroundColor;
  final Color surfaceColor;
  final Color surfaceElevatedColor;
  final Color borderColor;
  final Color accentColor;
  final Color accentForegroundColor;
  final Color brandColor;
  final Color verifiedBadgeColor;
  final Color onlineIndicatorColor;
  final Color textPrimary;
  final Color textSecondary;
  final Color textMuted;
  final List<Color> heroGradientColors;
  final SystemUiOverlayStyle overlayStyle;
}

/// Filter modes for [InboxScreen].
enum InboxFilterTab { all, unread, requests }

/// Reusable Messages / Inbox screen featuring a rounded 4-color gradient
/// "Let's Stay Connected" hero header with search, connected-people strip,
/// segmented All / Unread / Requests pills, incoming request actions, and
/// staggered conversation rows.
class InboxScreen extends StatefulWidget {
  const InboxScreen({
    super.key,
    required this.conversations,
    this.incomingRequests = const [],
    this.contacts = const [],
    this.heroTitleLine1 = "Let's Stay",
    this.heroTitleLine2 = 'Connected',
    this.searchHint = 'Search...',
    this.addContactLabel = 'Add',
    this.emptyActionLabel = 'Discover People',
    this.isLoading = false,
    this.theme,
    this.bottomPadding = 100,
    this.onBack,
    this.onRefresh,
    this.onConversationTap,
    this.onStartChat,
    this.onComposeTap,
    this.onAcceptRequest,
    this.onDeclineRequest,
    this.onDiscoverTap,
  });

  final List<InboxConversation> conversations;
  final List<InboxRequestItem> incomingRequests;
  final List<InboxContact> contacts;
  final String heroTitleLine1;
  final String heroTitleLine2;
  final String searchHint;
  final String addContactLabel;
  final String emptyActionLabel;
  final bool isLoading;
  final InboxScreenTheme? theme;
  final double bottomPadding;
  final VoidCallback? onBack;
  final Future<void> Function()? onRefresh;
  final ValueChanged<InboxConversation>? onConversationTap;
  final ValueChanged<InboxContact>? onStartChat;
  final VoidCallback? onComposeTap;
  final ValueChanged<InboxRequestItem>? onAcceptRequest;
  final ValueChanged<InboxRequestItem>? onDeclineRequest;
  final VoidCallback? onDiscoverTap;

  @override
  State<InboxScreen> createState() => _InboxScreenState();
}

class _InboxScreenState extends State<InboxScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  InboxFilterTab _activeFilter = InboxFilterTab.all;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  InboxScreenTheme get _resolvedTheme =>
      widget.theme ?? InboxScreenTheme.obsidian();

  void _handleCompose(InboxScreenTheme palette) {
    HapticFeedback.lightImpact();
    if (widget.onComposeTap != null) {
      widget.onComposeTap!();
      return;
    }

    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (sheetCtx) {
        final people = widget.contacts;
        return Container(
          height: MediaQuery.sizeOf(sheetCtx).height * 0.58,
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
          decoration: BoxDecoration(
            color: palette.surfaceColor,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
            border: Border(top: BorderSide(color: palette.borderColor)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: palette.borderColor,
                    borderRadius: BorderRadius.circular(999),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              Text(
                'Start a Conversation',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w700,
                  color: palette.textPrimary,
                  letterSpacing: -0.3,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'Pick someone you are connected with',
                style: TextStyle(
                  fontSize: 12.5,
                  color: palette.textSecondary,
                ),
              ),
              const SizedBox(height: 14),
              Expanded(
                child: people.isEmpty
                    ? Center(
                        child: Text(
                          'No available connections right now.',
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            color: palette.textSecondary,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      )
                    : ListView.separated(
                        physics: const BouncingScrollPhysics(),
                        itemCount: people.length,
                        separatorBuilder: (ctx, idx) =>
                            const SizedBox(height: 8),
                        itemBuilder: (_, idx) {
                          final person = people[idx];
                          final initials = person.displayName.trim().isNotEmpty
                              ? person.displayName.trim()[0].toUpperCase()
                              : '?';
                          return ListTile(
                            contentPadding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 2,
                            ),
                            leading: _InboxAvatar(
                              avatarUrl: person.avatarUrl,
                              initials: initials,
                              size: 44,
                              gradientColors: person.gradientColors,
                            ),
                            title: Row(
                              children: [
                                Flexible(
                                  child: Text(
                                    person.displayName,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 15.5,
                                      color: palette.textPrimary,
                                    ),
                                  ),
                                ),
                                if (person.isVerified)
                                  Padding(
                                    padding: const EdgeInsets.only(left: 5),
                                    child: Icon(
                                      Icons.verified_rounded,
                                      size: 14,
                                      color: palette.verifiedBadgeColor,
                                    ),
                                  ),
                              ],
                            ),
                            subtitle: Text(
                              '@${person.username}',
                              style: TextStyle(
                                color: palette.textMuted,
                                fontWeight: FontWeight.w600,
                                fontSize: 12.5,
                              ),
                            ),
                            trailing: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 7,
                              ),
                              decoration: BoxDecoration(
                                color: palette.brandColor,
                                borderRadius: BorderRadius.circular(999),
                              ),
                              child: const Text(
                                'Chat',
                                style: TextStyle(
                                  color: Colors.white,
                                  fontWeight: FontWeight.w700,
                                  fontSize: 12,
                                ),
                              ),
                            ),
                            onTap: () {
                              HapticFeedback.lightImpact();
                              Navigator.of(sheetCtx).pop();
                              widget.onStartChat?.call(person);
                            },
                          );
                        },
                      ),
              ),
            ],
          ),
        );
      },
    );
  }

  void _handleConversationTap(InboxConversation conversation) {
    HapticFeedback.lightImpact();
    if (conversation.isPending) {
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            behavior: SnackBarBehavior.floating,
            content: Text(
              'Request sent to ${conversation.peerName} — chat opens once they accept.',
            ),
          ),
        );
      return;
    }
    widget.onConversationTap?.call(conversation);
  }

  @override
  Widget build(BuildContext context) {
    final palette = _resolvedTheme;
    final topInset = MediaQuery.paddingOf(context).top;
    final query = _searchQuery.trim().toLowerCase();

    final unreadTotal =
        widget.conversations.where((c) => c.unreadCount > 0).length;
    final incomingRequests = widget.incomingRequests.where((req) {
      if (query.isEmpty) return true;
      return req.senderName.toLowerCase().contains(query) ||
          req.senderHandle.toLowerCase().contains(query);
    }).toList();

    final outgoingPending =
        widget.conversations.where((c) => c.isPending).where(
      (c) {
        if (query.isEmpty) return true;
        return c.peerName.toLowerCase().contains(query) ||
            c.peerHandle.toLowerCase().contains(query);
      },
    ).toList();

    final requestsTotal = widget.incomingRequests.length +
        widget.conversations.where((c) => c.isPending).length;

    final List<InboxConversation> filteredConversations =
        switch (_activeFilter) {
      InboxFilterTab.all => query.isEmpty
          ? widget.conversations
          : widget.conversations.where((c) {
              return c.peerName.toLowerCase().contains(query) ||
                  c.peerHandle.toLowerCase().contains(query) ||
                  c.lastMessageSnippet.toLowerCase().contains(query);
            }).toList(),
      InboxFilterTab.unread => widget.conversations.where((c) {
          if (c.unreadCount <= 0) return false;
          if (query.isEmpty) return true;
          return c.peerName.toLowerCase().contains(query) ||
              c.peerHandle.toLowerCase().contains(query) ||
              c.lastMessageSnippet.toLowerCase().contains(query);
        }).toList(),
      InboxFilterTab.requests => outgoingPending,
    };

    final heroStops = palette.heroGradientColors.length >= 4
        ? palette.heroGradientColors.take(4).toList()
        : const [
            Color(0xFF78A3AD),
            Color(0xFF7D78A8),
            Color(0xFF9790BA),
            Color(0xFFA9ABB8),
          ];

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: palette.overlayStyle,
      child: Scaffold(
        backgroundColor: palette.backgroundColor,
        body: RefreshIndicator(
          color: palette.accentColor,
          backgroundColor: palette.surfaceColor,
          onRefresh: () {
            HapticFeedback.selectionClick();
            return widget.onRefresh?.call() ?? Future<void>.value();
          },
          child: CustomScrollView(
            physics: const AlwaysScrollableScrollPhysics(
              parent: BouncingScrollPhysics(),
            ),
            slivers: [
              SliverToBoxAdapter(
                child: Container(
                  decoration: BoxDecoration(
                    borderRadius: const BorderRadius.vertical(
                      bottom: Radius.circular(32),
                    ),
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: heroStops,
                      stops: const [0.0, 0.36, 0.70, 1.0],
                    ),
                  ),
                  padding: EdgeInsets.fromLTRB(20, topInset + 14, 20, 22),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          if (widget.onBack != null ||
                              Navigator.canPop(context))
                            _BouncingPressable(
                              key: const ValueKey('inbox_back_button'),
                              onTap: () {
                                if (widget.onBack != null) {
                                  widget.onBack!();
                                } else {
                                  Navigator.maybePop(context);
                                }
                              },
                              scaleFactor: 0.90,
                              child: Container(
                                width: 38,
                                height: 38,
                                margin: const EdgeInsets.only(right: 10),
                                decoration: BoxDecoration(
                                  color: Colors.black.withValues(alpha: 0.20),
                                  shape: BoxShape.circle,
                                ),
                                child: const Icon(
                                  Icons.arrow_back_ios_new_rounded,
                                  size: 15,
                                  color: Colors.white,
                                ),
                              ),
                            ),
                          Expanded(
                            child: Container(
                              height: 40,
                              padding:
                                  const EdgeInsets.symmetric(horizontal: 14),
                              decoration: BoxDecoration(
                                color: Colors.black.withValues(alpha: 0.22),
                                borderRadius: BorderRadius.circular(999),
                              ),
                              child: Row(
                                children: [
                                  Icon(
                                    Icons.search_rounded,
                                    size: 18,
                                    color: Colors.white.withValues(alpha: 0.85),
                                  ),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: TextField(
                                      controller: _searchController,
                                      onChanged: (val) =>
                                          setState(() => _searchQuery = val),
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w500,
                                      ),
                                      cursorColor: Colors.white,
                                      decoration: InputDecoration(
                                        hintText: widget.searchHint,
                                        hintStyle: TextStyle(
                                          color: Colors.white
                                              .withValues(alpha: 0.68),
                                          fontSize: 13.5,
                                        ),
                                        filled: false,
                                        fillColor: Colors.transparent,
                                        border: InputBorder.none,
                                        enabledBorder: InputBorder.none,
                                        focusedBorder: InputBorder.none,
                                        isDense: true,
                                        contentPadding: EdgeInsets.zero,
                                      ),
                                    ),
                                  ),
                                  if (_searchQuery.isNotEmpty)
                                    GestureDetector(
                                      onTap: () {
                                        _searchController.clear();
                                        setState(() => _searchQuery = '');
                                      },
                                      child: Icon(
                                        Icons.close_rounded,
                                        size: 16,
                                        color: Colors.white
                                            .withValues(alpha: 0.75),
                                      ),
                                    ),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 12),
                          _BouncingPressable(
                            key: const ValueKey('inbox_new_chat_btn'),
                            onTap: () => _handleCompose(palette),
                            scaleFactor: 0.90,
                            child: Container(
                              width: 38,
                              height: 38,
                              decoration: BoxDecoration(
                                color: Colors.black.withValues(alpha: 0.16),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.edit_outlined,
                                size: 17,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 22),
                      Text(
                        widget.heroTitleLine1,
                        style: TextStyle(
                          fontSize: 33,
                          fontWeight: FontWeight.w700,
                          color: Colors.white.withValues(alpha: 0.74),
                          letterSpacing: -1.1,
                          height: 1.04,
                        ),
                      ),
                      Text(
                        widget.heroTitleLine2,
                        style: const TextStyle(
                          fontSize: 33,
                          fontWeight: FontWeight.w800,
                          color: Colors.white,
                          letterSpacing: -1.1,
                          height: 1.08,
                        ),
                      ),
                      const SizedBox(height: 20),
                      SizedBox(
                        height: 86,
                        child: ListView.separated(
                          scrollDirection: Axis.horizontal,
                          physics: const BouncingScrollPhysics(),
                          itemCount: widget.conversations.length + 1,
                          separatorBuilder: (ctx, idx) =>
                              const SizedBox(width: 14),
                          itemBuilder: (context, index) {
                            if (index == 0) {
                              return _AddContactCircle(
                                label: widget.addContactLabel,
                                onTap: () => _handleCompose(palette),
                              );
                            }
                            final conv = widget.conversations[index - 1];
                            return _BouncingPressable(
                              onTap: () => _handleConversationTap(conv),
                              scaleFactor: 0.92,
                              child: SizedBox(
                                width: 62,
                                child: Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Container(
                                      width: 58,
                                      height: 58,
                                      padding: const EdgeInsets.all(2.2),
                                      decoration: BoxDecoration(
                                        shape: BoxShape.circle,
                                        border: Border.all(
                                          color: Colors.white
                                              .withValues(alpha: 0.92),
                                          width: 2.0,
                                        ),
                                      ),
                                      child: _InboxAvatar(
                                        avatarUrl: conv.peerAvatarUrl,
                                        initials: conv.resolvedInitials,
                                        size: 50,
                                        gradientColors: conv.peerGradientColors,
                                      ),
                                    ),
                                    const SizedBox(height: 6),
                                    Text(
                                      conv.resolvedFirstName,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w600,
                                        color: Colors.white
                                            .withValues(alpha: 0.92),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SliverToBoxAdapter(child: SizedBox(height: 14)),
              SliverToBoxAdapter(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  physics: const BouncingScrollPhysics(),
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 10),
                  child: Row(
                    children: [
                      _InboxFilterPill(
                        key: const ValueKey('inbox_filter_all'),
                        label: 'All',
                        selected: _activeFilter == InboxFilterTab.all,
                        theme: palette,
                        onTap: () =>
                            setState(() => _activeFilter = InboxFilterTab.all),
                      ),
                      const SizedBox(width: 8),
                      _InboxFilterPill(
                        key: const ValueKey('inbox_filter_unread'),
                        label: 'Unread',
                        badgeCount: unreadTotal,
                        selected: _activeFilter == InboxFilterTab.unread,
                        theme: palette,
                        onTap: () => setState(
                          () => _activeFilter = InboxFilterTab.unread,
                        ),
                      ),
                      const SizedBox(width: 8),
                      _InboxFilterPill(
                        key: const ValueKey('inbox_filter_requests'),
                        label: 'Requests',
                        badgeCount: requestsTotal,
                        selected: _activeFilter == InboxFilterTab.requests,
                        theme: palette,
                        onTap: () => setState(
                          () => _activeFilter = InboxFilterTab.requests,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              if (_activeFilter == InboxFilterTab.requests)
                if (incomingRequests.isEmpty && outgoingPending.isEmpty)
                  SliverFillRemaining(
                    hasScrollBody: false,
                    child: _InboxEmptyState(
                      icon: Icons.mark_chat_unread_outlined,
                      theme: palette,
                      title: query.isEmpty
                          ? 'No requests right now'
                          : 'No matching requests',
                      subtitle: query.isEmpty
                          ? 'Incoming connection requests and sent requests appear here.'
                          : 'Try searching with a different name or handle.',
                    ),
                  )
                else
                  SliverPadding(
                    padding: EdgeInsets.fromLTRB(
                      20,
                      4,
                      20,
                      widget.bottomPadding,
                    ),
                    sliver: SliverList(
                      delegate: SliverChildListDelegate([
                        if (incomingRequests.isNotEmpty) ...[
                          Text(
                            'INCOMING REQUESTS',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.7,
                              color: palette.textMuted,
                            ),
                          ),
                          const SizedBox(height: 10),
                          for (final req in incomingRequests)
                            _InboxIncomingRequestRow(
                              request: req,
                              theme: palette,
                              onAccept: () {
                                HapticFeedback.mediumImpact();
                                widget.onAcceptRequest?.call(req);
                              },
                              onDecline: () {
                                HapticFeedback.selectionClick();
                                widget.onDeclineRequest?.call(req);
                              },
                            ),
                          const SizedBox(height: 16),
                        ],
                        if (outgoingPending.isNotEmpty) ...[
                          Text(
                            'SENT REQUESTS',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.7,
                              color: palette.textMuted,
                            ),
                          ),
                          const SizedBox(height: 6),
                          for (final conv in outgoingPending)
                            _ConversationRow(
                              conversation: conv,
                              theme: palette,
                              onTap: () => _handleConversationTap(conv),
                            ),
                        ],
                      ]),
                    ),
                  )
              else if (widget.isLoading && widget.conversations.isEmpty)
                SliverFillRemaining(
                  hasScrollBody: false,
                  child: Center(
                    child:
                        CircularProgressIndicator(color: palette.accentColor),
                  ),
                )
              else if (filteredConversations.isEmpty)
                SliverFillRemaining(
                  hasScrollBody: false,
                  child: _InboxEmptyState(
                    icon: _activeFilter == InboxFilterTab.unread
                        ? Icons.done_all_rounded
                        : Icons.chat_bubble_outline_rounded,
                    theme: palette,
                    title: query.isNotEmpty
                        ? 'No Matching Chats'
                        : (_activeFilter == InboxFilterTab.unread
                            ? "You're all caught up"
                            : 'Your next conversation starts with a connection.'),
                    subtitle: query.isNotEmpty
                        ? 'Try searching with a different name or handle.'
                        : (_activeFilter == InboxFilterTab.unread
                            ? 'No unread conversations right now.'
                            : 'Discover people who share your interests and start something new.'),
                    actionLabel:
                        (query.isEmpty && _activeFilter == InboxFilterTab.all)
                            ? widget.emptyActionLabel
                            : null,
                    onAction:
                        (query.isEmpty && _activeFilter == InboxFilterTab.all)
                            ? widget.onDiscoverTap
                            : null,
                  ),
                )
              else
                SliverPadding(
                  padding: EdgeInsets.fromLTRB(
                    20,
                    4,
                    20,
                    widget.bottomPadding,
                  ),
                  sliver: SliverList(
                    delegate: SliverChildBuilderDelegate(
                      (context, index) {
                        final conv = filteredConversations[index];
                        return _StaggeredEntrance(
                          delay: Duration(milliseconds: index * 45),
                          child: _ConversationRow(
                            conversation: conv,
                            theme: palette,
                            onTap: () => _handleConversationTap(conv),
                          ),
                        );
                      },
                      childCount: filteredConversations.length,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _AddContactCircle extends StatelessWidget {
  const _AddContactCircle({
    required this.label,
    required this.onTap,
  });

  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return _BouncingPressable(
      onTap: onTap,
      scaleFactor: 0.92,
      child: SizedBox(
        width: 62,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              width: 58,
              height: 58,
              child: CustomPaint(
                painter: _DashedCirclePainter(
                  color: Colors.white.withValues(alpha: 0.72),
                ),
                child: Container(
                  margin: const EdgeInsets.all(3),
                  decoration: BoxDecoration(
                    color: Colors.black.withValues(alpha: 0.18),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.add_rounded,
                    color: Colors.white,
                    size: 24,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 6),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: Colors.white.withValues(alpha: 0.92),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DashedCirclePainter extends CustomPainter {
  const _DashedCirclePainter({required this.color});

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.4
      ..style = PaintingStyle.stroke;

    final radius = (math.min(size.width, size.height) / 2) - 4;
    final rect = Rect.fromCircle(
      center: Offset(size.width / 2, size.height / 2),
      radius: radius,
    );
    const dashCount = 24;
    const sweep = (2 * math.pi) / dashCount;
    for (int i = 0; i < dashCount; i++) {
      canvas.drawArc(rect, i * sweep, sweep * 0.55, false, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _DashedCirclePainter oldDelegate) =>
      oldDelegate.color != color;
}

class _InboxAvatar extends StatelessWidget {
  const _InboxAvatar({
    required this.initials,
    required this.size,
    required this.gradientColors,
    this.avatarUrl,
  });

  final String? avatarUrl;
  final String initials;
  final double size;
  final List<Color> gradientColors;

  @override
  Widget build(BuildContext context) {
    final cleanUrl = avatarUrl?.trim() ?? '';
    final colors = gradientColors.length >= 2
        ? gradientColors
        : const [Color(0xFF6B00EB), Color(0xFF0070EB)];

    final fallback = DecoratedBox(
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: colors,
        ),
      ),
      child: Center(
        child: Text(
          initials,
          style: TextStyle(
            color: Colors.white,
            fontSize: size * 0.36,
            fontWeight: FontWeight.w800,
            letterSpacing: 0.3,
          ),
        ),
      ),
    );

    return ClipOval(
      child: SizedBox(
        width: size,
        height: size,
        child: cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')
            ? Image.network(
                cleanUrl,
                fit: BoxFit.cover,
                errorBuilder: (ctx, error, stackTrace) => fallback,
              )
            : fallback,
      ),
    );
  }
}

class _ConversationRow extends StatelessWidget {
  const _ConversationRow({
    required this.conversation,
    required this.theme,
    required this.onTap,
  });

  final InboxConversation conversation;
  final InboxScreenTheme theme;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final snippetText = conversation.lastMessageSnippet.isNotEmpty
        ? conversation.lastMessageSnippet
        : (conversation.messageCount > 0
            ? '${conversation.messageCount} message${conversation.messageCount > 1 ? "s" : ""}'
            : 'Tap to start chatting');
    final isUnsentSnippet =
        conversation.isUnsent || snippetText == 'Message unsent';
    final hasUnread = conversation.unreadCount > 0;

    return _BouncingPressable(
      onTap: onTap,
      scaleFactor: 0.985,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 12),
        child: Row(
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                _InboxAvatar(
                  avatarUrl: conversation.peerAvatarUrl,
                  initials: conversation.resolvedInitials,
                  size: 52,
                  gradientColors: conversation.peerGradientColors,
                ),
                if (conversation.isOnline)
                  Positioned(
                    bottom: 0,
                    right: 0,
                    child: Container(
                      width: 14,
                      height: 14,
                      decoration: BoxDecoration(
                        color: theme.onlineIndicatorColor,
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: theme.backgroundColor,
                          width: 2.5,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Flexible(
                              child: Text(
                                conversation.peerName,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 16,
                                  fontWeight: hasUnread
                                      ? FontWeight.w800
                                      : FontWeight.w700,
                                  color: theme.textPrimary,
                                  letterSpacing: -0.2,
                                ),
                              ),
                            ),
                            if (conversation.isVerified)
                              Padding(
                                padding: const EdgeInsets.only(left: 5),
                                child: Icon(
                                  Icons.verified_rounded,
                                  color: theme.verifiedBadgeColor,
                                  size: 14,
                                ),
                              ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 10),
                      if (hasUnread)
                        Container(
                          width: 7,
                          height: 7,
                          margin: const EdgeInsets.only(right: 6),
                          decoration: BoxDecoration(
                            color: theme.accentColor,
                            shape: BoxShape.circle,
                          ),
                        ),
                      Text(
                        conversation.lastActiveTime,
                        style: TextStyle(
                          fontSize: 11.5,
                          fontWeight:
                              hasUnread ? FontWeight.w700 : FontWeight.w500,
                          color:
                              hasUnread ? theme.accentColor : theme.textMuted,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          snippetText,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            fontSize: 13.5,
                            fontWeight:
                                hasUnread ? FontWeight.w600 : FontWeight.w400,
                            fontStyle: isUnsentSnippet
                                ? FontStyle.italic
                                : FontStyle.normal,
                            color: isUnsentSnippet
                                ? theme.textMuted
                                : (hasUnread
                                    ? theme.textPrimary.withValues(alpha: 0.90)
                                    : theme.textSecondary),
                          ),
                        ),
                      ),
                      if (hasUnread)
                        Container(
                          key:
                              ValueKey('inbox_unread_badge_${conversation.id}'),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 7,
                            vertical: 2.5,
                          ),
                          margin: const EdgeInsets.only(left: 8),
                          decoration: BoxDecoration(
                            color: theme.accentColor,
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: Text(
                            '${conversation.unreadCount}',
                            style: TextStyle(
                              color: theme.accentForegroundColor,
                              fontSize: 11,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _InboxFilterPill extends StatelessWidget {
  const _InboxFilterPill({
    super.key,
    required this.label,
    required this.selected,
    required this.theme,
    required this.onTap,
    this.badgeCount = 0,
  });

  final String label;
  final bool selected;
  final InboxScreenTheme theme;
  final VoidCallback onTap;
  final int badgeCount;

  @override
  Widget build(BuildContext context) {
    return _BouncingPressable(
      onTap: () {
        HapticFeedback.selectionClick();
        onTap();
      },
      scaleFactor: 0.94,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: selected ? theme.accentColor : theme.surfaceColor,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(
            color: selected ? theme.accentColor : theme.borderColor,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              label,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: selected
                    ? theme.accentForegroundColor
                    : theme.textPrimary.withValues(alpha: 0.85),
              ),
            ),
            if (badgeCount > 0) ...[
              const SizedBox(width: 6),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 6, vertical: 1.5),
                decoration: BoxDecoration(
                  color: selected
                      ? theme.accentForegroundColor.withValues(alpha: 0.16)
                      : theme.textPrimary.withValues(alpha: 0.10),
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  '$badgeCount',
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: FontWeight.w800,
                    color: selected
                        ? theme.accentForegroundColor
                        : theme.accentColor,
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _InboxIncomingRequestRow extends StatelessWidget {
  const _InboxIncomingRequestRow({
    required this.request,
    required this.theme,
    required this.onAccept,
    required this.onDecline,
  });

  final InboxRequestItem request;
  final InboxScreenTheme theme;
  final VoidCallback onAccept;
  final VoidCallback onDecline;

  @override
  Widget build(BuildContext context) {
    final initial = request.senderName.trim().isNotEmpty
        ? request.senderName.trim()[0].toUpperCase()
        : '?';
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.surfaceColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: theme.borderColor),
      ),
      child: Row(
        children: [
          _InboxAvatar(
            avatarUrl: request.senderAvatarUrl,
            initials: initial,
            size: 46,
            gradientColors: request.senderGradientColors,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  request.senderName,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: theme.textPrimary,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  request.kind == 'meet_up' && request.spotName != null
                      ? 'Meet Up at ${request.spotName}'
                      : '${request.senderHandle} · Wants to connect',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 12,
                    color: theme.textSecondary,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          _BouncingPressable(
            onTap: onDecline,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
              decoration: BoxDecoration(
                color: theme.surfaceElevatedColor,
                borderRadius: BorderRadius.circular(999),
              ),
              child: Text(
                'Decline',
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w600,
                  color: theme.textPrimary.withValues(alpha: 0.78),
                ),
              ),
            ),
          ),
          const SizedBox(width: 6),
          _BouncingPressable(
            onTap: onAccept,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
              decoration: BoxDecoration(
                color: theme.accentColor,
                borderRadius: BorderRadius.circular(999),
              ),
              child: Text(
                'Accept',
                style: TextStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w800,
                  color: theme.accentForegroundColor,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _InboxEmptyState extends StatelessWidget {
  const _InboxEmptyState({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.theme,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final InboxScreenTheme theme;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 64,
              height: 64,
              decoration: BoxDecoration(
                color: theme.surfaceColor,
                shape: BoxShape.circle,
                border: Border.all(color: theme.borderColor),
              ),
              child: Icon(
                icon,
                color: theme.accentColor,
                size: 28,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              title,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 17.5,
                fontWeight: FontWeight.w700,
                color: theme.textPrimary,
              ),
            ),
            const SizedBox(height: 6),
            Text(
              subtitle,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 13,
                color: theme.textSecondary,
                height: 1.4,
              ),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 18),
              _BouncingPressable(
                onTap: onAction!,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 20,
                    vertical: 11,
                  ),
                  decoration: BoxDecoration(
                    color: theme.accentColor,
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    actionLabel!,
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w800,
                      color: theme.accentForegroundColor,
                    ),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _StaggeredEntrance extends StatelessWidget {
  const _StaggeredEntrance({
    required this.child,
    this.delay = Duration.zero,
  });

  final Widget child;
  final Duration delay;

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: 1),
      duration:
          Duration(milliseconds: 240 + delay.inMilliseconds.clamp(0, 360)),
      curve: Curves.easeOutCubic,
      builder: (_, value, builtChild) {
        return Opacity(
          opacity: value,
          child: Transform.translate(
            offset: Offset(0, (1 - value) * 10),
            child: builtChild,
          ),
        );
      },
      child: child,
    );
  }
}

class _BouncingPressable extends StatefulWidget {
  const _BouncingPressable({
    super.key,
    required this.child,
    required this.onTap,
    this.scaleFactor = 0.94,
  });

  final Widget child;
  final VoidCallback onTap;
  final double scaleFactor;

  @override
  State<_BouncingPressable> createState() => _BouncingPressableState();
}

class _BouncingPressableState extends State<_BouncingPressable>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _scale;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 130),
      reverseDuration: const Duration(milliseconds: 150),
    );
    _scale = Tween<double>(begin: 1.0, end: widget.scaleFactor).animate(
      CurvedAnimation(
        parent: _controller,
        curve: Curves.easeInOutCubic,
        reverseCurve: Curves.easeOutBack,
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return MouseRegion(
      cursor: SystemMouseCursors.click,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) {
          if (!MediaQuery.disableAnimationsOf(context)) {
            _controller.forward();
          }
        },
        onTapUp: (_) {
          if (_controller.value > 0) _controller.reverse();
        },
        onTapCancel: () {
          if (_controller.value > 0) _controller.reverse();
        },
        onTap: () {
          HapticFeedback.lightImpact();
          widget.onTap();
        },
        child: ScaleTransition(
          scale: _scale,
          child: widget.child,
        ),
      ),
    );
  }
}
