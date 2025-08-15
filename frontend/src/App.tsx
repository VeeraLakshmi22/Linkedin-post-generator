import { useState } from 'react';
import { Header } from './components/Header';
import { PostGenerator } from './components/PostGenerator';
import { PosterCreator } from './components/PosterCreator';
import { TextExtractor } from './components/TextExtractor';

function App() {
  const [activeTab, setActiveTab] = useState('post');

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'post':
        return <PostGenerator />;
      case 'poster':
        return <PosterCreator />;
      case 'extract':
        return <TextExtractor />;
      default:
        return <PostGenerator />;
    }
  };

  return (
    <div className="min-h-screen bg-grey-50">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="py-8">
        {renderActiveComponent()}
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600">
              LinkedIn Poster Generator - Create professional posts and certificates with ease
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Built with React, TypeScript, and Tailwind CSS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;