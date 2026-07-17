import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BriefcaseBusiness, 
  BrainCircuit, 
  ShieldCheck, 
  Zap, 
  ChevronRight, 
  Target, 
  Users, 
  FileCheck,
  Search,
  Mail,
  Send,
  LogOut,
  Sparkles
} from 'lucide-react';

const mockJobs = [
  {
    id: 'demo-frontend',
    title: 'Frontend Engineer',
    company: 'Northstar Labs',
    domain: 'Software Development',
    location: 'Remote',
    workMode: 'Remote',
    requiredSkills: ['React', 'TypeScript', 'CSS'],
    description: 'Build polished candidate-facing workflows for a fast-growing talent product.'
  },
  {
    id: 'demo-data',
    title: 'Data Analyst',
    company: 'BrightPath Health',
    domain: 'Data Analytics',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    requiredSkills: ['SQL', 'Power BI', 'Python'],
    description: 'Turn hiring, operations, and patient engagement data into clear decision support.'
  },
  {
    id: 'demo-cloud',
    title: 'Cloud Support Associate',
    company: 'Atlas Cloud',
    domain: 'Cloud Infrastructure',
    location: 'Pune',
    workMode: 'On-site',
    requiredSkills: ['AWS', 'Linux', 'Networking'],
    description: 'Help customers resolve production issues and grow into cloud operations ownership.'
  },
  {
    id: 'demo-backend',
    title: 'Java Developer',
    company: 'TechSolutions Inc',
    domain: 'Software Development',
    location: 'Hyderabad',
    workMode: 'Remote',
    requiredSkills: ['Java', 'Spring Boot', 'MySQL'],
    description: 'Design and develop robust backend systems and RESTful APIs.'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  
  // Job Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [filteredJobs, setFilteredJobs] = useState(mockJobs);

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem('jobSearchToken');
      const storedUser = JSON.parse(localStorage.getItem('jobSearchUser') || 'null');
      if (token && storedUser) {
        setIsLoggedIn(true);
        setUser(storedUser);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.toLowerCase().trim();
    const results = mockJobs.filter(job => {
      const matchesQuery = !query || 
        job.title.toLowerCase().includes(query) || 
        job.company.toLowerCase().includes(query) || 
        job.location.toLowerCase().includes(query) ||
        job.requiredSkills.some(s => s.toLowerCase().includes(query));
      
      const matchesDomain = !selectedDomain || job.domain === selectedDomain;
      return matchesQuery && matchesDomain;
    });
    setFilteredJobs(results);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setFormSubmitted(true);
      setContactForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setFormSubmitted(false), 5000);
    }
  };

  const logout = () => {
    localStorage.removeItem('jobSearchToken');
    localStorage.removeItem('jobSearchUser');
    setIsLoggedIn(false);
    setUser(null);
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-cyan-500/30">
      {/* Navbar */}
      <nav className="fixed w-full z-50 top-0 border-b border-white/5 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <BriefcaseBusiness className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">AI Talent<span className="text-cyan-400">Hub</span></span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#home" className="hover:text-white transition-colors">Home</a>
            <a href="#jobs" className="hover:text-white transition-colors">Search Jobs</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact Us</a>
          </div>

          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <>
                <Link to="/dashboard" className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1">
                  <Sparkles className="w-4 h-4" /> Dashboard
                </Link>
                <button onClick={logout} className="p-2 text-slate-400 hover:text-white transition-colors" title="Log Out">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">Log in</Link>
                <Link to="/login" className="px-5 py-2.5 text-sm font-medium text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-full transition-all duration-300 font-bold shadow-lg shadow-cyan-500/20">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main id="home" className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-cyan-300 mb-8 backdrop-blur-sm">
            <Zap className="w-4 h-4" />
            <span>AI-Powered Skill Match Evaluation</span>
          </div>
          
          <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
            Find the job you match. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Hire candidates who fit.
            </span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg lg:text-xl text-slate-400 mb-12">
            The next-generation hiring platform that intelligently analyzes resumes, matches candidate profiles with job requirements, and streamlines communication.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isLoggedIn ? (
              <Link to="/dashboard" className="w-full sm:w-auto px-8 py-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-full transition-all duration-300 shadow-lg flex items-center justify-center gap-2">
                Go to Dashboard <ChevronRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="w-full sm:w-auto px-8 py-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-full transition-all duration-300 shadow-lg flex items-center justify-center gap-2">
                  Post vacancy as Employer <ChevronRight className="w-5 h-5" />
                </Link>
                <Link to="/login" className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-full transition-all duration-300 border border-white/10 flex items-center justify-center gap-2 backdrop-blur-md">
                  Find jobs as Candidate <Target className="w-5 h-5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Interactive Job Search Section */}
      <section id="jobs" className="py-24 border-t border-white/5 bg-slate-900/40 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Explore Available Openings</h2>
            <p className="text-slate-400">Search vacancies by title, company, location, or required skills.</p>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearch} className="max-w-3xl mx-auto mb-16 flex flex-col md:flex-row items-center gap-4 bg-slate-900/90 border border-white/10 rounded-2xl p-4 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-2 flex-1 w-full border-b md:border-b-0 md:border-r border-white/10 pb-3 md:pb-0">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input 
                type="text" 
                placeholder="Search title, skills, location..." 
                className="bg-transparent border-0 outline-none w-full text-slate-100 placeholder-slate-500 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="w-full md:w-48 pb-3 md:pb-0">
              <select 
                className="bg-transparent border-0 outline-none w-full text-slate-300 text-sm cursor-pointer"
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
              >
                <option value="" className="bg-slate-950 text-slate-300">All domains</option>
                <option value="Software Development" className="bg-slate-950 text-slate-300">Software Development</option>
                <option value="Data Analytics" className="bg-slate-950 text-slate-300">Data Analytics</option>
                <option value="Cloud Infrastructure" className="bg-slate-950 text-slate-300">Cloud Infrastructure</option>
              </select>
            </div>

            <button type="submit" className="w-full md:w-auto px-6 py-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm">
              Search
            </button>
          </form>

          {/* Job List Output */}
          <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {filteredJobs.map((job) => (
              <div key={job.id} className="bg-slate-900/60 border border-white/5 p-6 rounded-2xl flex flex-col justify-between hover:border-cyan-400/30 transition-all duration-300">
                <div>
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <h3 className="text-xl font-bold text-white">{job.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-semibold">{job.workMode}</span>
                  </div>
                  <p className="text-cyan-400/90 text-sm font-medium mb-4">{job.company} — {job.location}</p>
                  <p className="text-slate-400 text-sm mb-6 leading-relaxed">{job.description}</p>
                </div>
                
                <div>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {job.requiredSkills.map(skill => (
                      <span key={skill} className="px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-md text-xs text-slate-300">{skill}</span>
                    ))}
                  </div>
                  
                  <Link 
                    to="/login" 
                    className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl border border-white/10 flex items-center justify-center gap-2 transition-colors text-sm"
                  >
                    Login to Apply <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
            
            {filteredJobs.length === 0 && (
              <div className="col-span-2 text-center py-12 text-slate-500">
                No matching vacancies found. Please try a different query.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Skill Matching Section */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Precision hiring with our <br/>
              <span className="text-cyan-400">Skill Matching API</span>
            </h2>
            <p className="text-slate-400 text-lg mb-8">
              Stop sifting through irrelevant applications. Our system evaluates candidate skills against job requirements, calculating an exact compatibility score.
            </p>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex flex-shrink-0 items-center justify-center border border-cyan-500/20">
                  <BrainCircuit className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1">Skill Gap Analysis</h3>
                  <p className="text-slate-400 text-sm">We compare candidate profiles directly with required skills, providing matched and missing skill lists.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex flex-shrink-0 items-center justify-center border border-blue-500/20">
                  <Target className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1">Eligibility Threshold</h3>
                  <p className="text-slate-400 text-sm">Candidates meeting the 50% matching threshold are marked "Eligible Candidate" and can be instantly accepted.</p>
                </div>
              </li>
            </ul>
          </div>
          
          <div className="relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-[2rem] blur opacity-20"></div>
            <div className="relative bg-slate-900 border border-white/10 rounded-[2rem] p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                <div>
                  <div className="text-sm text-slate-400 mb-1">Candidate Profile</div>
                  <div className="text-xl font-bold text-white">Alex Developer</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-400 mb-1">Match Score</div>
                  <div className="text-3xl font-extrabold text-cyan-400">60%</div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-slate-400 mb-2">Matched Skills</div>
                  <div className="flex gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs">Java</span>
                    <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs">Spring Boot</span>
                    <span className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs">MySQL</span>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-400 mb-2 mt-4">Missing Skills (Required by Job)</div>
                  <div className="flex gap-2 flex-wrap">
                    <span className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-xs">REST API</span>
                    <span className="px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-full text-xs">Docker</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 border-t border-white/5 bg-slate-900/30 relative">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Contact Us</h2>
            <p className="text-slate-400">Have questions about our talent matching platform? Send us a message.</p>
          </div>

          <div className="bg-slate-900/90 border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-md relative">
            {formSubmitted ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-cyan-500/20 border border-cyan-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Mail className="w-8 h-8 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Message Sent Successfully!</h3>
                <p className="text-slate-400">Thank you for reaching out. Our support team will get in touch with you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Your Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="John Doe" 
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 outline-none focus:border-cyan-400 transition-colors text-sm"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
                    <input 
                      type="email" 
                      required
                      placeholder="john@example.com" 
                      className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 outline-none focus:border-cyan-400 transition-colors text-sm"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Subject</label>
                  <input 
                    type="text" 
                    placeholder="Inquiry about recruiter packages..." 
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 outline-none focus:border-cyan-400 transition-colors text-sm"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Message</label>
                  <textarea 
                    required
                    rows="4"
                    placeholder="Describe your query in detail..." 
                    className="w-full bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 outline-none focus:border-cyan-400 transition-colors text-sm resize-none"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="w-full py-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2">
                  Send Message <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <BriefcaseBusiness className="w-6 h-6 text-cyan-400" />
            <span className="text-xl font-bold">AI TalentHub</span>
          </div>
          <div className="text-slate-500 text-sm">
            © {new Date().getFullYear()} AI TalentHub Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
