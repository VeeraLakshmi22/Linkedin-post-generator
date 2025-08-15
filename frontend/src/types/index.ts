export interface CertificateData {
  companyName: string;
  certificateName: string;
  issuedBy: string;
  completionDate: string;
  skillsUsed: string[];
  personalMessage: string;
  hashtags: string[];
  highlights: string[];
  url?: string;
}

export interface PosterData {
  title: string;
  name: string;
  skills: string[];
  certificateName?: string;
  issuedBy?: string;
  date: string;
  logoUrl?: string;
  style: 'neon-tech' | 'minimal-dark' | 'gradient-pro' | 'futuristic' | 'clean-certificate';
}

export interface ExtractedData {
  certificateTitle: string;
  recipientName: string;
  issuer: string;
  date: string;
  skills: string[];
  confidence: number;
}