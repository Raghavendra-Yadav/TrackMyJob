export interface JobApplication {
  _id: string;
  company: string;
  position: string;
  location?: string;
  status: string;
  notes?: string;
  salary?: string;
  jobUrl?: string;
  logoUrl?: string;
  order: number;
  columnId?: string;
  tags?: string[];
  description?: string;
  createdAt?: string;
}

export interface Column {
  _id: string;
  name: string;
  order: number;
  jobApplications: JobApplication[];
}

export interface Board {
  _id: string;
  name: string;
  columns: Column[];
}

export interface Resume {
  _id: string;
  userId: string;
  fileName: string;
  fileData?: string;
  contentType?: string;
  extractedText: string;
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
}
