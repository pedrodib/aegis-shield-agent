import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';

@Injectable()
export class GeminiProvider {
  private _model: ChatGoogleGenerativeAI;

  constructor(private readonly config: ConfigService) {
    this._model = new ChatGoogleGenerativeAI({
      model: this.config.get<string>('geminiModel') ?? 'gemini-1.5-pro',
      apiKey: this.config.get<string>('geminiApiKey'),
      temperature: 0.1,
      maxOutputTokens: 4096,
    });
  }

  get model(): ChatGoogleGenerativeAI {
    return this._model;
  }
}
