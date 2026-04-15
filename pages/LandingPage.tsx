import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Zap,
  FileText,
  GitBranch,
  Shield,
  Cloud,
  Code,
  Play,
  ChevronRight,
  Terminal,
  Layers,
  Cpu,
  Menu,
  X,
} from 'lucide-react';
import { BuildingBlocks } from '../components/3d/BuildingBlocks';
import { PrdScrollStrip } from '../components/landing/PrdScrollStrip';
import { TerminalText } from '../components/ui/TerminalText';
import { GridPattern } from '../components/ui/GridPattern';
import { ParticleField } from '../components/ui/ParticleField';
import { SpotlightCard } from '../components/ui/SpotlightCard';
import { GlowButton } from '../components/ui/GlowButton';
import { BorderBeam } from '../components/ui/BorderBeam';
import { cn } from '../utils/cn';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const scrollToSection = (id: string) => {
    closeMobileMenu();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'AI-Powered Discovery',
      description: 'Intelligent 10-question discovery process that extracts every technical detail from your vision.',
      color: 'text-terminal-green',
      size: 'large',
    },
    {
      icon: <FileText className="w-6 h-6" />,
      title: 'Production-Ready PRDs',
      description: 'Generate comprehensive technical documentation that engineers can immediately implement.',
      color: 'text-terminal-cyan',
      size: 'large',
    },
    {
      icon: <GitBranch className="w-6 h-6" />,
      title: 'Architecture Diagrams',
      description: 'Auto-generate Mermaid diagrams for system architecture and data flows.',
      color: 'text-terminal-purple',
      size: 'small',
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Security Modeling',
      description: 'Built-in security checks and risk assessment frameworks.',
      color: 'text-terminal-green',
      size: 'small',
    },
    {
      icon: <Cloud className="w-6 h-6" />,
      title: 'Infra Planning',
      description: 'Scaling strategies and deployment architecture.',
      color: 'text-terminal-cyan',
      size: 'small',
    },
    {
      icon: <Code className="w-6 h-6" />,
      title: 'API Specifications',
      description: 'Complete endpoint docs with schemas and auth.',
      color: 'text-terminal-orange',
      size: 'small',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Describe',
      description: 'Share your product vision. Upload docs, paste ideas, or just talk.',
      icon: <Terminal className="w-5 h-5" />,
    },
    {
      num: '02',
      title: 'Discover',
      description: 'AI interrogates your vision through 10 deep technical questions.',
      icon: <Layers className="w-5 h-5" />,
    },
    {
      num: '03',
      title: 'Deploy',
      description: 'Get a production-ready PRD with diagrams, APIs, and infrastructure plans.',
      icon: <Cpu className="w-5 h-5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-forge-bg text-white overflow-x-hidden overflow-y-auto">
      {/* Navigation */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-forge-bg/90 backdrop-blur-2xl border-b border-white/[0.04]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400/90 to-cyan-500/80 flex items-center justify-center shadow-md shadow-black/30">
              <span className="text-forge-bg font-mono font-bold text-sm">{'{ }'}</span>
            </div>
            <span className="text-xl font-bold font-display bg-gradient-to-r from-emerald-300/95 to-cyan-400/90 bg-clip-text text-transparent">
              Architect Pro
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => scrollToSection('features')}
              className="hidden md:block px-4 py-2 text-sm font-medium text-zinc-400 hover:text-terminal-green transition-colors font-mono"
            >
              features
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="hidden md:block px-4 py-2 text-sm font-medium text-zinc-400 hover:text-terminal-green transition-colors font-mono"
            >
              how_it_works
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="hidden md:block px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Sign In
            </button>
            <GlowButton glowStyle="soft" onClick={() => navigate('/app')} size="sm">
              Launch App
              <ArrowRight className="w-4 h-4" />
            </GlowButton>
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg border border-white/[0.06] bg-forge-card text-zinc-300 hover:text-terminal-green hover:border-terminal-green/30 transition-colors"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                key="mobile-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 top-[72px] z-40 bg-forge-bg/60 backdrop-blur-sm md:hidden"
                onClick={closeMobileMenu}
              />

              {/* Drawer panel */}
              <motion.div
                key="mobile-drawer"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="absolute top-full left-0 right-0 z-50 md:hidden bg-forge-card border-b border-white/[0.06] shadow-2xl"
              >
                <nav className="flex flex-col px-6 py-4 gap-1">
                  <button
                    onClick={() => scrollToSection('features')}
                    className="w-full text-left px-4 py-3 rounded-lg text-sm font-mono text-zinc-300 hover:text-terminal-green hover:bg-white/[0.04] transition-colors"
                  >
                    &gt;_ features
                  </button>
                  <button
                    onClick={() => scrollToSection('how-it-works')}
                    className="w-full text-left px-4 py-3 rounded-lg text-sm font-mono text-zinc-300 hover:text-terminal-green hover:bg-white/[0.04] transition-colors"
                  >
                    &gt;_ how_it_works
                  </button>
                  <button
                    onClick={() => scrollToSection('prd-strip')}
                    className="w-full text-left px-4 py-3 rounded-lg text-sm font-mono text-zinc-300 hover:text-terminal-green hover:bg-white/[0.04] transition-colors"
                  >
                    &gt;_ spec_cards
                  </button>
                  <button
                    onClick={() => scrollToSection('demo')}
                    className="w-full text-left px-4 py-3 rounded-lg text-sm font-mono text-zinc-300 hover:text-terminal-green hover:bg-white/[0.04] transition-colors"
                  >
                    &gt;_ demo
                  </button>
                  <div className="pt-2 pb-1 border-t border-white/[0.06]">
                    <button
                      onClick={() => {
                        closeMobileMenu();
                        navigate('/app');
                      }}
                      className="w-full mt-2 px-4 py-3 rounded-lg text-sm font-mono font-semibold text-forge-bg bg-terminal-green hover:bg-terminal-green/90 transition-colors shadow-lg shadow-terminal-green/20"
                    >
                      Launch App &rarr;
                    </button>
                  </div>
                </nav>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-28 pb-20 px-6 lg:px-8 min-h-screen flex items-center overflow-hidden">
        <GridPattern className="opacity-40" />
        <ParticleField particleCount={5} />

        <div className="relative max-w-7xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-400/20 rounded-full mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-400/90" />
                <span className="text-xs font-mono font-semibold text-emerald-400/95">AI-Powered PRD Generation</span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black font-display mb-6 leading-[1.1]">
                <span className="text-white">Build Your</span>
                <br />
                <span className="bg-gradient-to-r from-emerald-300/95 to-cyan-400/90 bg-clip-text text-transparent">
                  Blueprint,
                </span>
                <br />
                <span className="text-white">Block by Block</span>
              </h1>

              <div className="mb-8 p-4 bg-forge-card/80 border border-white/[0.06] rounded-xl backdrop-blur-sm">
                <TerminalText
                  sequence={[
                    'generating production-ready PRD...',
                    2000,
                    'analyzing system architecture...',
                    2000,
                    'mapping API endpoints...',
                    2000,
                    'building deployment strategy...',
                    2000,
                  ]}
                  className="text-sm"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <GlowButton glowStyle="soft" onClick={() => navigate('/app')} size="lg">
                  Start Building
                  <ArrowRight className="w-5 h-5" />
                </GlowButton>
                <GlowButton
                  glowStyle="soft"
                  variant="outline"
                  size="lg"
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  <Play className="w-4 h-4" />
                  See How It Works
                </GlowButton>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6">
                {[
                  { value: '10x', label: 'Faster PRDs' },
                  { value: '95%', label: 'Time Saved' },
                  { value: '100%', label: 'Technical' },
                ].map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-3xl font-black font-display text-emerald-400/95 mb-1">
                      {stat.value}
                    </div>
                    <div className="text-xs text-zinc-500 font-mono">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right: 3D Building Blocks */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div
                className={cn(
                  'relative w-full h-[500px] rounded-[2rem] p-3 sm:p-4',
                  'bg-gradient-to-b from-white/[0.07] to-white/[0.02]',
                  'border border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_28px_56px_rgba(0,0,0,0.4)]',
                  'backdrop-blur-md',
                )}
              >
                <div className="relative h-full rounded-[1.35rem] overflow-hidden border border-black/25 bg-[#08090e]/85 shadow-[inset_0_0_48px_rgba(0,0,0,0.45)]">
                  <BuildingBlocks className="w-full h-full min-h-0" />
                </div>
                <div className="absolute bottom-5 left-5 right-5 p-3 rounded-xl bg-[#0c0d12]/85 backdrop-blur-md border border-white/[0.06]">
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                    <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
                    assembling your app architecture...
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <PrdScrollStrip />

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-6 lg:px-8 relative">
        <GridPattern dotColor="rgba(0, 212, 255, 0.05)" fade={true} />
        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-xs font-mono text-terminal-cyan uppercase tracking-widest">&gt;_ process</span>
            <h2 className="text-4xl md:text-5xl font-bold font-display mt-3 mb-4">How It Works</h2>
            <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
              Three simple steps from idea to production-ready documentation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15 }}
              >
                <SpotlightCard className="h-full">
                  <div className="p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-4xl font-black font-display text-terminal-green/20">{step.num}</span>
                      <div className="w-10 h-10 rounded-xl bg-terminal-green/10 border border-terminal-green/20 flex items-center justify-center text-terminal-green">
                        {step.icon}
                      </div>
                    </div>
                    <h3 className="text-xl font-bold font-display mb-3">{step.title}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">{step.description}</p>
                    {idx < steps.length - 1 && (
                      <div className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2">
                        <ChevronRight className="w-6 h-6 text-terminal-green/30" />
                      </div>
                    )}
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>

          {/* Connecting line */}
          <div className="hidden md:block absolute top-[55%] left-[18%] right-[18%] h-px bg-gradient-to-r from-terminal-green/0 via-terminal-green/20 to-terminal-green/0 -z-10" />
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-xs font-mono text-terminal-green uppercase tracking-widest">&gt;_ capabilities</span>
            <h2 className="text-4xl md:text-5xl font-bold font-display mt-3 mb-4">Powerful Features</h2>
            <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
              Everything you need to create comprehensive technical documentation.
            </p>
          </motion.div>

          {/* Bento Grid: 2 large + 4 small */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className={feature.size === 'large' ? 'lg:col-span-2' : 'lg:col-span-1'}
              >
                <SpotlightCard className="h-full group">
                  <div className="p-7 relative overflow-hidden">
                    <div className={`w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center ${feature.color} mb-5 group-hover:scale-110 transition-transform`}>
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-bold font-display mb-2">{feature.title}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">{feature.description}</p>

                    {/* Decorative code bracket */}
                    <div className="absolute -bottom-4 -right-4 text-7xl font-mono text-white/[0.02] font-bold select-none">
                      {'{ }'}
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Demo Terminal */}
      <section id="demo" className="py-24 px-6 lg:px-8 relative">
        <GridPattern dotColor="rgba(0, 255, 136, 0.04)" />
        <div className="max-w-4xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-xs font-mono text-terminal-cyan uppercase tracking-widest">&gt;_ demo</span>
            <h2 className="text-4xl font-bold font-display mt-3 mb-4">See It In Action</h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-forge-card">
              <BorderBeam duration={9} className="opacity-[0.35]" />
              {/* Terminal Title Bar */}
              <div className="flex items-center gap-2 px-4 py-3 bg-forge-bg/80 border-b border-white/[0.06]">
                <div className="w-3 h-3 rounded-full bg-terminal-red/60" />
                <div className="w-3 h-3 rounded-full bg-terminal-orange/60" />
                <div className="w-3 h-3 rounded-full bg-terminal-green/60" />
                <span className="ml-3 text-xs font-mono text-zinc-500">architect-pro -- prd-generation</span>
              </div>
              {/* Terminal Content */}
              <div className="p-6 font-mono text-sm space-y-3 min-h-[250px]">
                <div className="text-zinc-500">$ architect-pro generate --project &quot;fintech-app&quot;</div>
                <TerminalText
                  sequence={[
                    '> Analyzing project requirements...',
                    1500,
                    '> Generating system architecture...',
                    1500,
                    '> Mapping API endpoints (23 found)...',
                    1500,
                    '> Building security model...',
                    1500,
                    '> Creating deployment strategy...',
                    1500,
                    '> PRD complete! 47 pages generated.',
                    3000,
                  ]}
                  className="text-sm"
                  speed={30}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="relative p-12 rounded-3xl bg-forge-card border border-white/[0.06] text-center overflow-hidden">
              <BorderBeam colorFrom="#34d399" colorTo="#22d3ee" duration={8} className="opacity-40" />
              <GridPattern dotColor="rgba(0, 255, 136, 0.06)" fade={false} className="rounded-3xl" />
              <div className="relative z-10">
                <h2 className="text-4xl md:text-5xl font-bold font-display mb-4">
                  Ready to Build Your Blueprint?
                </h2>
                <p className="text-lg text-zinc-400 mb-8 max-w-2xl mx-auto">
                  Start creating production-ready technical documentation today. No credit card required.
                </p>
                <GlowButton glowStyle="soft" onClick={() => navigate('/app')} size="lg">
                  Start Building Free
                  <ArrowRight className="w-5 h-5" />
                </GlowButton>
                <p className="text-xs text-zinc-600 mt-4 font-mono">free forever // no credit card</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-8 border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-terminal-green to-terminal-cyan flex items-center justify-center">
                <span className="text-forge-bg font-mono font-bold text-xs">{'{ }'}</span>
              </div>
              <span className="text-lg font-bold font-display">Architect Pro</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-zinc-500 font-mono">
              <button className="hover:text-terminal-green transition-colors cursor-pointer">privacy</button>
              <button className="hover:text-terminal-green transition-colors cursor-pointer">terms</button>
              <button className="hover:text-terminal-green transition-colors cursor-pointer">contact</button>
            </div>
            <p className="text-zinc-600 text-xs font-mono">
              Built with {'{ code }'} // {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>

      {/* Scroll to Top */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: scrolled ? 1 : 0 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 p-3 bg-emerald-400 text-forge-bg rounded-full shadow-lg shadow-black/40 hover:scale-110 transition-all z-50 border border-white/10"
        aria-label="Scroll to top"
      >
        <ChevronRight className="w-5 h-5 -rotate-90" />
      </motion.button>
    </div>
  );
};

export default LandingPage;
