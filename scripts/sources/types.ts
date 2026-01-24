export interface RawBreed {
  source: string;
  url: string;
  original_name: string;
  images: string[];
  fields: Record<string, unknown>;
  text: string;
}

export interface DiscoverResult {
  source: string;
  directoryUrl: string;
  breeds: Array<{ name: string; url: string }>; // discovered links
}


