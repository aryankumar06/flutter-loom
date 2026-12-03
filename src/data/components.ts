export type ComponentKind = 'dashboard' | 'profile' | 'checkout';

export type ComponentItem = {
  kind: ComponentKind;
  number: string;
  title: string;
  fileName: string;
  description: string;
  tags: string[];
  prompt: string;
  code: string;
};

export const components: ComponentItem[] = [
  {
    kind: 'dashboard',
    number: '01',
    title: 'Quiet dashboard',
    fileName: 'quiet_dashboard.dart',
    description:
      'Sidebar NavigationRail with Overview, Widgets, and Activity tabs, a 7D/30D range switch, and clickable daily build bars.',
    tags: ['NavigationRail', 'Charts', 'Responsive'],
    prompt:
      'Create a Flutter Material 3 dashboard with a #FBFBF9 canvas, a 60px #0A203B NavigationRail on the left, a 7D/30D SegmentedButton range toggle, three hairline-bordered summary cards, and an interactive weekly bar chart.',
    code: `import 'package:flutter/material.dart';

class QuietDashboard extends StatefulWidget {
  const QuietDashboard({super.key});

  @override
  State<QuietDashboard> createState() => _QuietDashboardState();
}

class _QuietDashboardState extends State<QuietDashboard> {
  int _selectedRail = 0;
  bool _isThirtyDays = false;

  static const _weeklyBars = [0.32, 0.54, 0.40, 0.78, 0.60, 0.90, 0.72];
  static const _monthlyBars = [0.48, 0.66, 0.58, 0.84, 0.76, 0.94, 0.81];
  static const _days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  @override
  Widget build(BuildContext context) {
    final bars = _isThirtyDays ? _monthlyBars : _weeklyBars;

    return Scaffold(
      backgroundColor: const Color(0xFFFBFBF9),
      body: Row(
        children: [
          NavigationRail(
            backgroundColor: const Color(0xFF0A203B),
            selectedIndex: _selectedRail,
            onDestinationSelected: (i) => setState(() => _selectedRail = i),
            destinations: const [
              NavigationRailDestination(
                icon: Icon(Icons.grid_view_rounded, color: Colors.white54),
                selectedIcon: Icon(Icons.grid_view_rounded, color: Colors.white),
                label: Text('Overview'),
              ),
              NavigationRailDestination(
                icon: Icon(Icons.code_rounded, color: Colors.white54),
                selectedIcon: Icon(Icons.code_rounded, color: Colors.white),
                label: Text('Widgets'),
              ),
              NavigationRailDestination(
                icon: Icon(Icons.show_chart_rounded, color: Colors.white54),
                selectedIcon: Icon(Icons.show_chart_rounded, color: Colors.white),
                label: Text('Activity'),
              ),
            ],
          ),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.all(28),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Good morning, Aryan.',
                        style: TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w500,
                          color: Color(0xFF1B2B3E),
                        ),
                      ),
                      SegmentedButton<bool>(
                        segments: const [
                          ButtonSegment(value: false, label: Text('7D')),
                          ButtonSegment(value: true, label: Text('30D')),
                        ],
                        selected: {_isThirtyDays},
                        onSelectionChanged: (next) {
                          setState(() => _isThirtyDays = next.first);
                        },
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Expanded(
                    child: Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        border: Border.all(color: const Color(0xFFE2E6E6)),
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: List.generate(bars.length, (index) {
                          return Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              AnimatedContainer(
                                duration: const Duration(milliseconds: 260),
                                width: 14,
                                height: 110 * bars[index],
                                color: const Color(0xFFD9E4EF),
                              ),
                              const SizedBox(height: 8),
                              Text(_days[index], style: const TextStyle(fontSize: 10)),
                            ],
                          );
                        }),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}`,
  },
  {
    kind: 'profile',
    number: '02',
    title: 'Profile / 04',
    fileName: 'profile_04.dart',
    description:
      'Header with an inline name and role editor, paired with Collected and About tabs inside a CustomScrollView.',
    tags: ['CustomScrollView', 'Tabs', 'Inline Edit'],
    prompt:
      'Build a Flutter Material 3 profile screen on a #F5F3EE background with a #243B4C CircleAvatar, inline edit fields for name and role, and a two-tab TabBar switching between a 4-column SliverGrid and an About panel.',
    code: `import 'package:flutter/material.dart';

class ProfileSurface extends StatefulWidget {
  const ProfileSurface({super.key});

  @override
  State<ProfileSurface> createState() => _ProfileSurfaceState();
}

class _ProfileSurfaceState extends State<ProfileSurface>
    with SingleTickerProviderStateMixin {
  late final TabController _tabs = TabController(length: 2, vsync: this);

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F3EE),
      body: CustomScrollView(
        slivers: [
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(32, 36, 32, 20),
            sliver: SliverToBoxAdapter(
              child: Row(
                children: [
                  const CircleAvatar(
                    radius: 34,
                    backgroundColor: Color(0xFF243B4C),
                    child: Text('AK', style: TextStyle(color: Color(0xFFECF1EF))),
                  ),
                  const SizedBox(width: 20),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Flutter UI Architect',
                            style: TextStyle(fontSize: 11, color: Color(0xFF87918D))),
                        SizedBox(height: 4),
                        Text('Aryan Kumar',
                            style: TextStyle(fontSize: 22, fontWeight: FontWeight.w500)),
                      ],
                    ),
                  ),
                  OutlinedButton(
                    onPressed: () {},
                    child: const Text('Edit profile'),
                  ),
                ],
              ),
            ),
          ),
          SliverToBoxAdapter(
            child: TabBar(
              controller: _tabs,
              indicatorColor: const Color(0xFF253F4E),
              labelColor: const Color(0xFF263F4D),
              unselectedLabelColor: const Color(0xFF9DA49E),
              tabs: const [Tab(text: 'Collected'), Tab(text: 'About')],
            ),
          ),
          SliverFillRemaining(
            child: TabBarView(
              controller: _tabs,
              children: [
                GridView.count(
                  padding: const EdgeInsets.all(24),
                  crossAxisCount: 4,
                  crossAxisSpacing: 8,
                  mainAxisSpacing: 8,
                  children: const [
                    ColoredBox(color: Color(0xFFD8D5CA)),
                    ColoredBox(color: Color(0xFFC2CBD0)),
                    ColoredBox(color: Color(0xFF9CAFA9)),
                    ColoredBox(color: Color(0xFFD5B38E)),
                  ],
                ),
                const Padding(
                  padding: EdgeInsets.all(24),
                  child: Text('Building quiet, structured Flutter interfaces.'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}`,
  },
  {
    kind: 'checkout',
    number: '03',
    title: 'Focused checkout',
    fileName: 'focused_checkout.dart',
    description:
      'Two-column order form with an Annual/Monthly billing toggle, email and card validation, and an order confirmation state.',
    tags: ['Forms', 'Validation', 'Commerce'],
    prompt:
      'Design a Flutter Material 3 checkout screen on a #EBE9E2 background with an Annual/Monthly SegmentedButton toggle, live order total, validated TextFormField inputs for email and card details, and a #0C2946 FilledButton confirmation state.',
    code: `import 'package:flutter/material.dart';

class FocusedCheckout extends StatefulWidget {
  const FocusedCheckout({super.key});

  @override
  State<FocusedCheckout> createState() => _FocusedCheckoutState();
}

class _FocusedCheckoutState extends State<FocusedCheckout> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController(text: 'aryan@flutterloom.dev');
  bool _annualBilling = true;
  bool _confirmed = false;

  @override
  void dispose() {
    _emailController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final total = _annualBilling ? r'$48.00' : r'$6.00';

    return Scaffold(
      backgroundColor: const Color(0xFFEBE9E2),
      body: Padding(
        padding: const EdgeInsets.all(32),
        child: Form(
          key: _formKey,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Order summary', style: TextStyle(fontSize: 11)),
                    const SizedBox(height: 12),
                    Text(
                      _annualBilling ? 'Flutter Loom Annual' : 'Flutter Loom Monthly',
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w500),
                    ),
                    const SizedBox(height: 16),
                    SegmentedButton<bool>(
                      segments: const [
                        ButtonSegment(value: true, label: Text('Annual')),
                        ButtonSegment(value: false, label: Text('Monthly')),
                      ],
                      selected: {_annualBilling},
                      onSelectionChanged: (s) => setState(() => _annualBilling = s.first),
                    ),
                    const Divider(height: 36),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Total'),
                        Text(total, style: const TextStyle(fontWeight: FontWeight.w600)),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 40),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    TextFormField(
                      controller: _emailController,
                      decoration: const InputDecoration(labelText: 'Email address'),
                      validator: (v) =>
                          v != null && v.contains('@') ? null : 'Enter a valid email',
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF0C2946),
                        shape: const RoundedRectangleBorder(),
                      ),
                      onPressed: () {
                        if (_formKey.currentState?.validate() ?? false) {
                          setState(() => _confirmed = true);
                        }
                      },
                      child: Text(_confirmed ? 'Order confirmed' : 'Confirm purchase'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}`,
  },
];
