type Task<T> = () => Promise<T>;

export class RequestQueue {
  private concurrency: number;
  private running: number;
  private queue: Array<{
    task: Task<any>;
    resolve: (value: any) => void;
    reject: (reason: any) => void;
  }>;

  constructor(concurrency: number = 2) {
    this.concurrency = concurrency;
    this.running = 0;
    this.queue = [];
  }

  setConcurrency(num: number) {
    this.concurrency = num;
  }

  add<T>(task: Task<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({ task, resolve, reject });
      this.process();
    });
  }

  private process() {
    if (this.running >= this.concurrency || this.queue.length === 0) return;

    const item = this.queue.shift();
    if (!item) return;

    this.running++;
    
    // Add jitter/delay to prevent instant rate limit hits
    const delay = Math.random() * 500 + 200; 

    setTimeout(() => {
      item.task()
        .then(item.resolve)
        .catch(item.reject)
        .finally(() => {
          this.running--;
          this.process();
        });
    }, delay);
  }
}

export const requestQueue = new RequestQueue(2);