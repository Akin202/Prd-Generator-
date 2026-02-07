import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Sparkles, 
  Zap, 
  Shield, 
  Cloud, 
  Code, 
  CheckCircle2,
  FileText,
  GitBranch,
  Lock,
  Mic,
  Download,
  Play,
  Star,
  ChevronRight
} from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'AI-Powered Discovery',
      description: 'Intelligent 10-question discovery process that extracts every technical detail from your vision',
      color: 'from-yellow-500/20 to-orange-500/20',
      iconColor: 'text-yellow-400'
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: 'Production-Ready PRDs',
      description: 'Generate comprehensive technical documentation that engineers can immediately implement',
      color: 'from-blue-500/20 to-cyan-500/20',
      iconColor: 'text-blue-400'
    },
    {
      icon: <GitBranch className="w-8 h-8" />,
      title: 'Architecture Diagrams',
      description: 'Automatically generate Mermaid diagrams for system architecture and data flows',
      color: 'from-purple-500/20 to-pink-500/20',
      iconColor: 'text-purple-400'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Security & Compliance',
      description: 'Built-in security modeling, compliance checks, and risk assessment frameworks',
      color: 'from-green-500/20 to-emerald-500/20',
      iconColor: 'text-green-400'
    },
    {
      icon: <Cloud className="w-8 h-8" />,
      title: 'Infrastructure Planning',
      description: 'Detailed infrastructure requirements, scaling strategies, and deployment plans',
      color: 'from-indigo-500/20 to-blue-500/20',
      iconColor: 'text-indigo-400'
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: 'API Specifications',
      description: 'Complete API documentation with endpoints, schemas, authentication, and examples',
      color: 'from-red-500/20 to-rose-500/20',
      iconColor: 'text-red-400'
    }
  ];

  const benefits = [
    '10-question structured discovery process',
    'Real-time PRD generation and versioning',
    'Export to Markdown or DOCX formats',
    'Secure local storage with encryption',
    'Voice input support for hands-free input',
    'File attachment capabilities',
    'Mermaid diagram generation',
    'Version history and rollback'
  ];

  const stats = [
    { value: '10x', label: 'Faster PRD Creation' },
    { value: '95%', label: 'Time Saved' },
    { value: '100%', label: 'Technical Accuracy' }
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden overflow-y-auto">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#0a0a0a]/80 backdrop-blur-2xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-indigo-500/50">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-purple-200 bg-clip-text text-transparent">
              Architect Pro
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden md:block px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Features
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="hidden md:block px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/app')}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-indigo-600/30 hover:scale-105 flex items-center gap-2"
            >
              Launch App
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 lg:px-8 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-600/20 via-purple-600/20 to-pink-600/20 rounded-full blur-3xl"></div>
          <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-gradient-to-br from-blue-600/10 to-cyan-600/10 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600/10 border border-indigo-500/20 rounded-full mb-8 backdrop-blur-xl"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-semibold text-indigo-400">AI-Powered PRD Generation</span>
            <span className="px-2 py-0.5 bg-indigo-600/20 rounded-full text-xs font-bold text-indigo-300">NEW</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight"
          >
            <span className="bg-gradient-to-r from-white via-indigo-100 to-purple-100 bg-clip-text text-transparent">
              Build Production-Ready
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Technical Blueprints
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-zinc-400 mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Transform your product vision into comprehensive technical documentation through intelligent discovery and AI-powered synthesis. 
            <span className="text-indigo-400 font-semibold"> Ship faster with confidence.</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            <button
              onClick={() => navigate('/app')}
              className="group px-8 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-indigo-600/50 transition-all hover:scale-105 flex items-center gap-2"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => {
                document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl font-semibold text-lg transition-all backdrop-blur-xl flex items-center gap-2"
            >
              <Play className="w-5 h-5" />
              Watch Demo
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-3 gap-8 max-w-2xl mx-auto"
          >
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center">
                <div className="text-4xl md:text-5xl font-black bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-zinc-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Demo Preview Section */}
      <section id="demo" className="py-20 px-6 lg:px-8 bg-gradient-to-b from-transparent via-[#0d0d0d] to-[#0a0a0a]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">See It In Action</h2>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
              Watch how Architect Pro transforms ideas into production-ready documentation
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-gradient-to-br from-[#1e1e1e] to-[#0d0d0d] p-1"
          >
            <div className="relative bg-[#0d0d0d] rounded-3xl overflow-hidden">
              {/* Mock Interface */}
              <div className="p-8 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div className="flex-1">
                    <div className="h-4 bg-zinc-800 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-zinc-900 rounded w-48"></div>
                  </div>
                </div>
                <div className="space-y-3 pl-14">
                  <div className="h-20 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-4">
                    <div className="h-4 bg-indigo-500/20 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-indigo-500/10 rounded w-1/2"></div>
                  </div>
                  <div className="h-32 bg-zinc-900/50 border border-white/5 rounded-2xl p-4">
                    <div className="space-y-2">
                      <div className="h-3 bg-zinc-800 rounded w-full"></div>
                      <div className="h-3 bg-zinc-800 rounded w-5/6"></div>
                      <div className="h-3 bg-zinc-800 rounded w-4/6"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto">
              Everything you need to create comprehensive technical documentation
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="group relative p-8 bg-gradient-to-br from-white/5 to-white/0 hover:from-white/10 hover:to-white/5 border border-white/5 hover:border-white/10 rounded-2xl transition-all backdrop-blur-xl"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} border border-white/10 flex items-center justify-center ${feature.iconColor} mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-zinc-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-6 lg:px-8 bg-gradient-to-b from-[#0a0a0a] via-[#0d0d0d] to-[#0a0a0a]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Why Choose <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Architect Pro</span>?
              </h2>
              <p className="text-xl text-zinc-400 mb-8 leading-relaxed">
                Streamline your product development process with intelligent discovery and automated documentation generation.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-zinc-300 text-lg">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="relative p-8 bg-gradient-to-br from-indigo-600/20 via-purple-600/20 to-pink-600/20 border border-indigo-500/30 rounded-3xl backdrop-blur-xl">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-purple-600/10 rounded-3xl blur-2xl"></div>
                <div className="relative z-10 space-y-4">
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-semibold text-white">Architect Pro</span>
                    </div>
                    <p className="text-sm text-zinc-300">I'll guide you through a structured discovery process...</p>
                  </div>
                  <div className="p-4 bg-indigo-600/20 rounded-xl border border-indigo-500/30 ml-auto max-w-[85%] backdrop-blur-xl">
                    <p className="text-sm text-white">I want to build a secure FinTech application...</p>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-semibold text-white">Architect Pro</span>
                    </div>
                    <p className="text-sm text-zinc-300">Great! Let's start with your core value proposition...</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative p-12 bg-gradient-to-br from-indigo-600/10 via-purple-600/10 to-pink-600/10 border border-indigo-500/30 rounded-3xl backdrop-blur-xl text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/5 to-purple-600/5 rounded-3xl blur-3xl"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Ready to Build Your Blueprint?
              </h2>
              <p className="text-xl text-zinc-400 mb-8 max-w-2xl mx-auto">
                Start creating production-ready technical documentation today. No credit card required.
              </p>
              <button
                onClick={() => navigate('/app')}
                className="px-10 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-indigo-600/50 transition-all hover:scale-105 flex items-center gap-2 mx-auto"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-sm text-zinc-500 mt-4">Free forever • No credit card required</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div 
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold">Architect Pro</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-zinc-500">
              <button 
                onClick={() => alert('Privacy policy coming soon!')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Privacy
              </button>
              <button 
                onClick={() => alert('Terms of service coming soon!')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Terms
              </button>
              <button 
                onClick={() => window.open('mailto:support@architectpro.dev', '_blank')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contact
              </button>
            </div>
            <p className="text-zinc-500 text-sm">
              © 2024 Architect Pro. Built with precision for technical teams.
            </p>
          </div>
        </div>
      </footer>

      {/* Scroll to Top Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-8 right-8 p-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg shadow-indigo-600/30 hover:scale-110 transition-all z-50"
        aria-label="Scroll to top"
      >
        <ChevronRight className="w-5 h-5 -rotate-90" />
      </motion.button>
    </div>
  );
};

export default LandingPage;
