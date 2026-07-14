export interface BrandChunk {
  id: string;
  source: string;
  content: string;
  similarity?: number;
}

export interface BrandSource {
  source: string;
  chunkCount: number;
}

export interface GenerateRequestBody {
  brandId: string;
  projectId: string;
  prompt: string;
  useRag: boolean;
  topK?: number;
}

export interface GenerateResponseBody {
  useRag: boolean;
  retrieved: BrandChunk[];
  finalPrompt: string;
  result: {
    conversationId: string;
    status: string;
    result?: {
      subject?: string;
      html?: string;
    };
  };
}
