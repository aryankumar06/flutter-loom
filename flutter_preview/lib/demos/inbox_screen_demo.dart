import 'package:flutter/material.dart';

import '../widgets/inbox_screen.dart';

/// Interactive demo showcasing [InboxScreen] with live search, filter pills,
/// incoming request acceptance/decline, and a compose sheet.
class InboxScreenDemo extends StatefulWidget {
  const InboxScreenDemo({super.key, this.initialLightMode = false});

  final bool initialLightMode;

  @override
  State<InboxScreenDemo> createState() => _InboxScreenDemoState();
}

class _InboxScreenDemoState extends State<InboxScreenDemo> {
  final List<InboxConversation> _conversations = [
    const InboxConversation(
      id: 'conv_aryan',
      peerId: 'usr_aryan',
      peerName: 'Aryan Kumar',
      peerHandle: '@aryan',
      peerGradientColors: [Color(0xFF03045E), Color(0xFF0277B6)],
      lastMessageSnippet: 'Pushed the new Inbox Screen hero gradient.',
      lastActiveTime: '2m',
      unreadCount: 2,
      messageCount: 14,
      isOnline: true,
      isVerified: true,
    ),
    const InboxConversation(
      id: 'conv_maya',
      peerId: 'usr_maya',
      peerName: 'Maya Lin',
      peerHandle: '@mayalin',
      peerGradientColors: [Color(0xFFCA2851), Color(0xFFFF6766)],
      lastMessageSnippet: 'Are we still testing the shader card tonight?',
      lastActiveTime: '18m',
      unreadCount: 1,
      messageCount: 8,
      isOnline: true,
    ),
    const InboxConversation(
      id: 'conv_devon',
      peerId: 'usr_devon',
      peerName: 'Devon Brooks',
      peerHandle: '@devonb',
      peerGradientColors: [Color(0xFF233B32), Color(0xFF4C7A66)],
      lastMessageSnippet: 'Message unsent',
      lastActiveTime: '1h',
      isUnsent: true,
    ),
    const InboxConversation(
      id: 'conv_sana',
      peerId: 'usr_sana',
      peerName: 'Sana Patel',
      peerHandle: '@sanapatel',
      peerGradientColors: [Color(0xFF6B00EB), Color(0xFF0070EB)],
      lastMessageSnippet: 'Sent the Figma frame specs over.',
      lastActiveTime: 'Yesterday',
      isOnline: false,
    ),
    const InboxConversation(
      id: 'pending_kiran',
      peerId: 'usr_kiran',
      peerName: 'Kiran Rao',
      peerHandle: '@kiranrao',
      peerGradientColors: [Color(0xFF7B4DFF), Color(0xFF48CBE4)],
      lastMessageSnippet: 'Requested · Waiting for them to accept',
      lastActiveTime: 'Pending',
      isPending: true,
    ),
  ];

  final List<InboxRequestItem> _requests = [
    const InboxRequestItem(
      id: 'req_1',
      senderId: 'usr_elena',
      senderName: 'Elena Vance',
      senderHandle: '@elenavance',
      kind: 'meet_up',
      spotName: 'Blue Bottle Studio',
      senderGradientColors: [Color(0xFF0277B6), Color(0xFF48CBE4)],
    ),
    const InboxRequestItem(
      id: 'req_2',
      senderId: 'usr_noah',
      senderName: 'Noah Alvarez',
      senderHandle: '@noahalvarez',
      senderGradientColors: [Color(0xFF6B00EB), Color(0xFFCA2851)],
    ),
  ];

  final List<InboxContact> _contacts = const [
    InboxContact(
      id: 'usr_tara',
      displayName: 'Tara Menon',
      username: 'taramenon',
      gradientColors: [Color(0xFF233B32), Color(0xFF8FBBA6)],
    ),
    InboxContact(
      id: 'usr_leo',
      displayName: 'Leo Hart',
      username: 'leohart',
      gradientColors: [Color(0xFF03045E), Color(0xFF48CBE4)],
    ),
  ];

  void _showFeedback(String message) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          behavior: SnackBarBehavior.floating,
          content: Text(message),
        ),
      );
  }

  void _acceptRequest(InboxRequestItem req) {
    setState(() {
      _requests.removeWhere((item) => item.id == req.id);
      _conversations.insert(
        0,
        InboxConversation(
          id: 'connected_${req.senderId}',
          peerId: req.senderId,
          peerName: req.senderName,
          peerHandle: req.senderHandle,
          peerGradientColors: req.senderGradientColors,
          lastMessageSnippet: 'Connected · Say hi',
          lastActiveTime: 'Just now',
          isOnline: true,
        ),
      );
    });
    _showFeedback('Accepted ${req.senderName}');
  }

  void _declineRequest(InboxRequestItem req) {
    setState(() {
      _requests.removeWhere((item) => item.id == req.id);
    });
    _showFeedback('Declined request from ${req.senderName}');
  }

  void _startChat(InboxContact contact) {
    final existingIdx =
        _conversations.indexWhere((c) => c.peerId == contact.id);
    setState(() {
      if (existingIdx == -1) {
        _conversations.insert(
          0,
          InboxConversation(
            id: 'chat_${contact.id}',
            peerId: contact.id,
            peerName: contact.displayName,
            peerHandle: '@${contact.username}',
            peerGradientColors: contact.gradientColors,
            lastMessageSnippet: 'New conversation started',
            lastActiveTime: 'Now',
            isOnline: true,
          ),
        );
      }
    });
    _showFeedback('Opened chat with ${contact.displayName}');
  }

  @override
  Widget build(BuildContext context) {
    final theme = widget.initialLightMode
        ? InboxScreenTheme.light()
        : InboxScreenTheme.obsidian();

    final screen = InboxScreen(
      conversations: _conversations,
      incomingRequests: _requests,
      contacts: _contacts,
      theme: theme,
      bottomPadding: 36,
      onBack: () => _showFeedback('Back navigation tapped'),
      onRefresh: () => Future<void>.delayed(const Duration(milliseconds: 500)),
      onConversationTap: (conv) {
        setState(() {
          final index = _conversations.indexWhere((c) => c.id == conv.id);
          if (index != -1 && conv.unreadCount > 0) {
            _conversations[index] = InboxConversation(
              id: conv.id,
              peerId: conv.peerId,
              peerName: conv.peerName,
              peerHandle: conv.peerHandle,
              peerGradientColors: conv.peerGradientColors,
              lastMessageSnippet: conv.lastMessageSnippet,
              lastActiveTime: conv.lastActiveTime,
              isOnline: conv.isOnline,
              isVerified: conv.isVerified,
              isUnsent: conv.isUnsent,
              messageCount: conv.messageCount,
            );
          }
        });
        _showFeedback('Opened thread with ${conv.peerName}');
      },
      onStartChat: _startChat,
      onAcceptRequest: _acceptRequest,
      onDeclineRequest: _declineRequest,
      onDiscoverTap: () => _showFeedback('Explore connections tapped'),
    );

    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth <= 520) {
          return screen;
        }
        return ColoredBox(
          color: widget.initialLightMode
              ? const Color(0xFFECEFF4)
              : const Color(0xFF0A0C12),
          child: Center(
            child: Container(
              width: 412,
              margin: const EdgeInsets.symmetric(vertical: 20),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(32),
                border: Border.all(
                  color: widget.initialLightMode
                      ? const Color(0xFFD6DBE6)
                      : const Color(0xFF232530),
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(
                      alpha: widget.initialLightMode ? 0.10 : 0.48,
                    ),
                    blurRadius: 36,
                    offset: const Offset(0, 18),
                  ),
                ],
              ),
              clipBehavior: Clip.antiAlias,
              child: screen,
            ),
          ),
        );
      },
    );
  }
}
