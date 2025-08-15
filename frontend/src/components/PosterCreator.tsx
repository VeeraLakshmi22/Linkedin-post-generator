import React, { useState, useRef } from 'react';
import { Download, Palette, Award, Image } from 'lucide-react';
import { PosterData } from '../types';

export const PosterCreator: React.FC = () => {
  const [posterData, setPosterData] = useState<PosterData>({
    title: 'Showcasing My Skills',
    name: '',
    skills: [],
    certificateName: '',
    issuedBy: '',
    date: '',
    logoUrl: '',
    style: 'gradient-pro',
  });
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleInputChange = (field: keyof PosterData, value: string | string[]) => {
    setPosterData(prev => ({ ...prev, [field]: value }));
  };

  const handleSkillsInput = (value: string) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    handleInputChange('skills', items);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = document.createElement('img');
      img.onload = () => {
        setLogoImage(img);
        handleInputChange('logoUrl', event.target?.result as string);
        generatePoster(); // Regenerate poster with the new logo
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const generatePoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Style-specific colors and fonts
    const styles = {
      'neon-tech': {
        bg: '#0a0a0a',
        primary: '#00ff88',
        secondary: '#00ccff',
        accent: '#ff0080',
        border: '#333333'
      },
      'minimal-dark': {
        bg: '#0f172a',
        primary: '#f8fafc',
        secondary: '#94a3b8',
        accent: '#8b5cf6',
        border: '#334155'
      },
      'gradient-pro': {
        bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        primary: '#ffffff',
        secondary: '#f0f0f0',
        accent: '#ffd700',
        border: '#ffffff'
      },
      'futuristic': {
        bg: '#1a1a2e',
        primary: '#00d4ff',
        secondary: '#ffffff',
        accent: '#ff6b6b',
        border: '#16213e'
      },
      'clean-certificate': {
        bg: '#ffffff',
        primary: '#2d3748',
        secondary: '#718096',
        accent: '#3182ce',
        border: '#e2e8f0'
      }
    };

    const currentStyle = styles[posterData.style];

    // Background
    if (posterData.style === 'gradient-pro') {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#667eea');
      gradient.addColorStop(1, '#764ba2');
      ctx.fillStyle = gradient;
    } else {
      ctx.fillStyle = currentStyle.bg;
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border
    ctx.strokeStyle = currentStyle.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    // Draw logo if available
    if (logoImage) {
      // Calculate dimensions to maintain aspect ratio
      const maxWidth = 120;
      const maxHeight = 80;
      let width = logoImage.width;
      let height = logoImage.height;

      if (width > maxWidth) {
        const ratio = maxWidth / width;
        width = maxWidth;
        height = height * ratio;
      }

      if (height > maxHeight) {
        const ratio = maxHeight / height;
        height = maxHeight;
        width = width * ratio;
      }

      // Position in top right corner with some margin
      const x = canvas.width - 40 - width;
      const y = 40;
      
      // Draw white background for logo (optional, can be removed)
      if (posterData.style !== 'clean-certificate') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 5, y - 5, width + 10, height + 10);
      }
      
      ctx.drawImage(logoImage, x, y, width, height);
    }

    // Title
    ctx.fillStyle = currentStyle.primary;
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(posterData.title, canvas.width / 2, 100);

    // Decorative line
    if (posterData.style === 'neon-tech') {
      ctx.shadowColor = currentStyle.accent;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = currentStyle.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 100, 120);
      ctx.lineTo(canvas.width / 2 + 100, 120);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = currentStyle.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2 - 100, 120);
      ctx.lineTo(canvas.width / 2 + 100, 120);
      ctx.stroke();
    }

    // Name
    ctx.fillStyle = currentStyle.primary;
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(posterData.name, canvas.width / 2, 180);

    // Skills showcase
    if (posterData.skills && posterData.skills.length > 0) {
      ctx.fillStyle = currentStyle.primary;
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText('Skills & Tools:', canvas.width / 2, 230);
      
      // Create skill badges
      posterData.skills.slice(0, 6).forEach((skill, index) => {
        const row = Math.floor(index / 3);
        const col = index % 3;
        const x = canvas.width / 2 - 95+ (col * 100);
        const y = 270 + (row * 60);
        
        // Skill badge background
        ctx.fillStyle = currentStyle.accent;
        ctx.fillRect(x - 40, y - 15, 80, 30);
        
        // Skill text
        ctx.fillStyle = posterData.style === 'gradient-pro' || posterData.style === 'clean-certificate' ? '#000000' : currentStyle.bg;
        ctx.font = 'bold 12px Arial, sans-serif';
        ctx.fillText(skill, x, y + 5);
      });
    }

    // Certificate info (if provided)
    if (posterData.certificateName) {
      ctx.fillStyle = currentStyle.secondary;
      ctx.font = '16px Arial, sans-serif';
      ctx.fillText(posterData.certificateName, canvas.width / 2, 420);
      
      if (posterData.issuedBy) {
        ctx.fillText(`by ${posterData.issuedBy}`, canvas.width / 2, 445);
      }
    }

    // Date
    if (posterData.date) {
      ctx.fillStyle = currentStyle.secondary;
      ctx.font = '14px Arial, sans-serif';
      ctx.fillText(posterData.date, canvas.width / 2, 480);
    }

    // Decorative elements based on style
    if (posterData.style === 'futuristic') {
      // Add some geometric shapes
      ctx.strokeStyle = currentStyle.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(50, 50, 20, 20);
      ctx.rect(canvas.width - 70, 50, 20, 20);
      ctx.rect(50, canvas.height - 70, 20, 20);
      ctx.rect(canvas.width - 70, canvas.height - 70, 20, 20);
      ctx.stroke();
    }
  };

  const downloadPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `${posterData.name || 'certificate'}-poster.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  React.useEffect(() => {
    if (posterData.name && posterData.skills.length > 0) {
      generatePoster();
    }
  }, [posterData]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Award className="w-5 h-5 mr-2 text-purple-600" />
            Create Skill Showcase Poster
          </h2>
          <p className="text-sm text-gray-600 mt-1">Design modern skill-focused posters for social media</p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                value={posterData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Showcasing My Skills"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                <input
                  type="text"
                  value={posterData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={posterData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skills & Tools</label>
              <input
                type="text"
                onChange={(e) => handleSkillsInput(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Python, React, AWS, Figma, Node.js (comma-separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Certificate/Course Name (Optional)</label>
              <input
                type="text"
                value={posterData.certificateName || ''}
                onChange={(e) => handleInputChange('certificateName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Advanced Web Development"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Issued By (Optional)</label>
              <input
                type="text"
                value={posterData.issuedBy || ''}
                onChange={(e) => handleInputChange('issuedBy', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Tech Academy"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Image className="w-4 h-4 mr-2" />
                Upload Logo (Optional)
              </label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleLogoUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 flex items-center justify-center"
              >
                {posterData.logoUrl ? 'Change Logo' : 'Select Logo Image'}
              </button>
              {posterData.logoUrl && (
                <div className="mt-2 text-xs text-gray-500">
                  Logo will appear in the top right corner of the poster
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Palette className="w-4 h-4 mr-2" />
                Style Theme
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'neon-tech', name: 'Neon Tech', bg: 'bg-black', border: 'border-green-400' },
                  { id: 'minimal-dark', name: 'Minimal Dark', bg: 'bg-slate-900', border: 'border-purple-400' },
                  { id: 'gradient-pro', name: 'Gradient Pro', bg: 'bg-gradient-to-r from-blue-500 to-purple-600', border: 'border-yellow-400' }
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => handleInputChange('style', style.id as PosterData['style'])}
                    className={`p-3 rounded-lg border-2 transition-colors ${
                      posterData.style === style.id
                        ? 'border-purple-500 ring-2 ring-purple-200'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-full h-8 rounded ${style.bg} ${style.border} border mb-2`}></div>
                    <span className="text-xs font-medium text-gray-700">{style.name}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                {[
                  { id: 'futuristic', name: 'Futuristic', bg: 'bg-indigo-900', border: 'border-cyan-400' },
                  { id: 'clean-certificate', name: 'Clean Certificate', bg: 'bg-white', border: 'border-blue-400' }
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => handleInputChange('style', style.id as PosterData['style'])}
                    className={`p-3 rounded-lg border-2 transition-colors ${
                      posterData.style === style.id
                        ? 'border-purple-500 ring-2 ring-purple-200'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-full h-8 rounded ${style.bg} ${style.border} border mb-2`}></div>
                    <span className="text-xs font-medium text-gray-700">{style.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={downloadPoster}
              disabled={!posterData.name || posterData.skills.length === 0}
              className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Poster
            </button>
          </div>

          <div className="lg:border-l lg:border-gray-200 lg:pl-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Preview</h3>
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <canvas
                ref={canvasRef}
                className="w-full h-auto border border-gray-300 rounded-lg shadow-sm"
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};