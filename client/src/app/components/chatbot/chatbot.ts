import { Component, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_QUESTIONS = [
  { label: '📋 Report lost item', text: 'How do I report a lost item?' },
  { label: '🔍 Claim found item', text: 'How do I claim a found item?' },
  { label: '✅ Admin approval', text: 'How does admin approval work?' },
  { label: '📧 Contact finder', text: 'How do I contact the finder after approval?' },
];

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './chatbot.html',
})
export class Chatbot implements AfterViewChecked {
  @ViewChild('bottom') bottom!: ElementRef;

  isOpen = signal(false);
  isBusy = signal(false);
  input = '';
  conversationId = '';

  // Typing indicator HTML
  readonly loadingDots = `<span style="display:inline-flex;gap:4px;align-items:center;padding:2px 0">
    <span style="display:block;width:5px;height:5px;background:#9ca3af;border-radius:50%;animation:dotBounce 1.2s ease-in-out infinite"></span>
    <span style="display:block;width:5px;height:5px;background:#9ca3af;border-radius:50%;animation:dotBounce 1.2s ease-in-out .15s infinite"></span>
    <span style="display:block;width:5px;height:5px;background:#9ca3af;border-radius:50%;animation:dotBounce 1.2s ease-in-out .3s infinite"></span>
  </span>`;

  messages = signal<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content:
        'Hi! Ask me anything about **CampusFind** — reporting items, claiming, or how the process works.',
    },
  ]);

  // 🔑 Set your Dify API key here
  private readonly DIFY_API_KEY = 'app-rmwMjo8myfJT66S5qo3wYguP';
  private readonly DIFY_URL = 'https://api.dify.ai/v1';

  constructor(private http: HttpClient) {}

  ngAfterViewChecked() {
    try {
      this.bottom?.nativeElement.scrollIntoView({ behavior: 'smooth' });
    } catch {}
  }

  toggle() {
    this.isOpen.update((v) => !v);
  }

  sendQuick(text: string) {
    this.send(text);
  }

  onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.send(this.input);
    }
  }

  send(text: string = this.input) {
    text = text.trim();
    if (!text || this.isBusy()) return;
    this.input = '';

    const uid = Date.now().toString();
    this.messages.update((m) => [...m, { id: uid, role: 'user', content: text }]);

    const loadId = uid + '-r';
    this.messages.update((m) => [...m, { id: loadId, role: 'assistant', content: '...' }]);
    this.isBusy.set(true);

    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.DIFY_API_KEY}`,
      'Content-Type': 'application/json',
    });

    // ✅ Dify WORKFLOW API (different from Chatbot API)
    const body = {
      inputs: { user_input: text }, // ✅ matches your Dify workflow input variable
      response_mode: 'blocking',
      user: 'cf-user',
    };

    this.http.post<any>(`${this.DIFY_URL}/workflows/run`, body, { headers }).subscribe({
      next: (res) => {
        // Workflow outputs live in res.data.outputs — fallback to any first key
        const outputs = res?.data?.outputs || res?.outputs || {};
        const answer =
          outputs.text || // try common output variable names
          outputs.answer ||
          outputs.result ||
          outputs.output ||
          outputs.response ||
          Object.values(outputs)[0] || // grab first output whatever the name
          'No response from workflow.';

        this.messages.update((m) =>
          m.map((msg) => (msg.id === loadId ? { ...msg, content: String(answer) } : msg)),
        );
        this.isBusy.set(false);
      },
      error: (err) => {
        console.error('Dify error:', err?.error);
        const errMsg = err?.error?.message || 'Could not reach the assistant. Please try again.';
        this.messages.update((m) =>
          m.map((msg) => (msg.id === loadId ? { ...msg, content: `⚠️ ${errMsg}` } : msg)),
        );
        this.isBusy.set(false);
      },
    });
  }

  format(text: string) {
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }

  get quickQuestions() {
    return QUICK_QUESTIONS;
  }
  get showQuicks() {
    return this.messages().length <= 1;
  }
}
