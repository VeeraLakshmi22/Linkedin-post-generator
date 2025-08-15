import React, { useState } from 'react';
import { Copy, Check, Sparkles, FileText } from 'lucide-react';
import { CertificateData } from '../types';

export const PostGenerator: React.FC = () => {
  const [formData, setFormData] = useState<CertificateData>({
    companyName: '',
    certificateName: '',
    issuedBy: '',
    completionDate: '',
    skillsUsed: [],
    personalMessage: '',
    hashtags: [],
    highlights: [],
    url: '',
  });

  const [generatedPost, setGeneratedPost] = useState('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleInputChange = (field: keyof CertificateData, value: string | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayInput = (field: 'skillsUsed' | 'hashtags' | 'highlights', value: string) => {
    const items = value.split(',').map(item => item.trim()).filter(item => item);
    handleInputChange(field, items);
  };

  const generatePost = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('http://localhost:5000/api/generate-post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data?.post) {
        setGeneratedPost(data.post);
      } else {
        setGeneratedPost('⚠️ Failed to generate a post. Please try again.');
      }
    } catch (error) {
      console.error('Error generating post:', error);
      setGeneratedPost('⚠️ Error generating content. Please check your connection or try again later.');
    }
    setIsGenerating(false);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(generatedPost);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-blue-600" />
            Generate LinkedIn Post
          </h2>
          <p className="text-sm text-gray-600 mt-1">Create engaging posts for your certifications and achievements</p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Google, Microsoft"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Completion Date</label>
                <input
                  type="date"
                  value={formData.completionDate}
                  onChange={(e) => handleInputChange('completionDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Certificate Name</label>
              <input
                type="text"
                value={formData.certificateName}
                onChange={(e) => handleInputChange('certificateName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Advanced React Development"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Issued By</label>
              <input
                type="text"
                value={formData.issuedBy}
                onChange={(e) => handleInputChange('issuedBy', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Coursera, Udemy, edX"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skills/Tools Used</label>
              <input
                type="text"
                onChange={(e) => handleArrayInput('skillsUsed', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="React, TypeScript, Node.js (comma-separated)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Personal Message</label>
              <textarea
                value={formData.personalMessage}
                onChange={(e) => handleInputChange('personalMessage', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Share your learning experience or key takeaways..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Highlights (Optional)</label>
              <input
                type="text"
                onChange={(e) => handleArrayInput('highlights', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="project-based, hands-on, etc."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hashtags</label>
                <input
                  type="text"
                  onChange={(e) => handleArrayInput('hashtags', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="webdev, react, certification"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Certificate URL (Optional)</label>
                <input
                  type="url"
                  value={formData.url}
                  onChange={(e) => handleInputChange('url', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://..."
                />
              </div>
            </div>

            <button
              onClick={generatePost}
              disabled={isGenerating || !formData.certificateName || !formData.issuedBy}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Post
                </>
              )}
            </button>
          </div>

          <div className="lg:border-l lg:border-gray-200 lg:pl-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Generated Post</h3>
            {generatedPost ? (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{generatedPost}</p>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
                </button>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-8 text-center border border-gray-200">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Fill in the form and click "Generate Post" to create your LinkedIn post</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
