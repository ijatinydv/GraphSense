let active: { owner: symbol; cancel: () => void } | undefined;

export class Narrator {
  private readonly owner = Symbol();
  private utterance?: SpeechSynthesisUtterance;
  speak(text: string, onError: () => void = () => {}) {
    active?.cancel();
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      onError();
      return;
    }
    const request = new SpeechSynthesisUtterance(text);
    this.utterance = request;
    active = { owner: this.owner, cancel: () => this.cancel() };
    const finish = () => {
      if (active?.owner === this.owner) active = undefined;
      this.utterance = undefined;
    };
    request.onend = finish;
    request.onerror = () => {
      finish();
      onError();
    };
    try {
      window.speechSynthesis.speak(request);
    } catch {
      finish();
      onError();
    }
  }
  cancel() {
    if (this.utterance) {
      this.utterance.onend = null;
      this.utterance.onerror = null;
      this.utterance = undefined;
      if (active?.owner === this.owner) {
        active = undefined;
        window.speechSynthesis?.cancel();
      }
    }
  }
}
