
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0">
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-bold text-indigo-600">SolucionaTodo AI</h3>
            <p className="text-slate-500 mt-2">Tu asistente inteligente para problemas del día a día.</p>
          </div>
          <div className="flex-1 flex justify-center space-x-6">
             <a href="#" className="text-slate-400 hover:text-slate-500">
                <span className="sr-only">Twitter</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.71v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
            </a>
            <a href="#" className="text-slate-400 hover:text-slate-500">
                <span className="sr-only">Instagram</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.024.06 1.378.06 3.808s-.012 2.784-.06 3.808c-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.024.048-1.378.06-3.808.06s-2.784-.012-3.808-.06c-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.048-1.024-.06-1.378-.06-3.808s.012-2.784.06-3.808c.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 016.345 2.525c.636-.247 1.363-.416 2.427-.465C9.794 2.013 10.148 2 12.315 2zm-1.161 1.043c-1.063.047-1.708.213-2.228.423-.62.258-1.082.593-1.522 1.033s-.775.903-1.033 1.522c-.21.52-.376 1.165-.423 2.228-.047 1.024-.06 1.35-.06 3.75s.013 2.726.06 3.75c.047 1.063.213 1.708.423 2.228.258.62.593 1.082 1.033 1.522s.903.775 1.522 1.033c.52.21 1.165.376 2.228.423 1.026.047 1.35.06 3.75.06s2.725-.013 3.75-.06c1.063-.047 1.708-.213 2.228-.423.62-.258 1.082-.593 1.522-1.033s.775-.903 1.033-1.522c.21-.52.376-1.165.423-2.228.047-1.024.06-1.35.06-3.75s-.013-2.726-.06-3.75c-.047-1.063-.213-1.708-.423-2.228a4.89 4.89 0 00-1.033-1.522 4.89 4.89 0 00-1.522-1.033c-.52-.21-1.165-.376-2.228-.423-1.025-.047-1.35-.06-3.75-.06s-2.725.013-3.75.06zM12 6.865a5.135 5.135 0 100 10.27 5.135 5.135 0 000-10.27zm0 8.132a3 3 0 110-6 3 3 0 010 6zm5.338-9.97a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z" clipRule="evenodd" /></svg>
            </a>
          </div>
          <div className="flex-1 flex justify-center md:justify-end space-x-6 text-sm font-medium text-slate-600">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Términos</a>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-slate-200 text-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} SolucionaTodo AI. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};
