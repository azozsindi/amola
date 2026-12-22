import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع أثناء تحميل الصفحة.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#0B0A0C] text-[#F4EFEA] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-[#151318] border border-[#2A252E] rounded-2xl p-8 text-center space-y-5">
            <h1 className="font-editorial text-2xl text-[#F4EFEA]">
              تعذر تحميل الذكرى مؤقتاً
            </h1>
            <p className="text-sm text-[#A89FA9] leading-relaxed">
              واجهنا مشكلة بسيطة في الاتصال بقاعدة البيانات. يمكنك إعادة المحاولة الآن.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-[#D9777F] text-[#0B0A0C] text-sm font-semibold hover:bg-[#E38B92] transition-colors whitespace-nowrap"
            >
              إعادة التحميل
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
