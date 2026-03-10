import React, { useState, useMemo, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { v4 as uuidv4 } from 'uuid';
import { ToastContext } from '../context/ToastContext';
import { Toast } from '../components/common/toast/Toast';
import { useAppSelector } from '../redux';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  content: string;
  type: ToastType;
}

interface ToastProviderProps {
  children: ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = (props) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const isDarkMode = useAppSelector(state => state.global.isDarkMode);
  
  const open = (content: string, type: ToastType) =>
    setToasts((currentToasts) => [
      ...currentToasts,
      { id: uuidv4(), content, type },
    ]);
  
  const close = (id: string) =>
    setToasts((currentToasts) =>
      currentToasts.filter((toast) => toast.id !== id)
    );
  
  const contextValue = useMemo(() => ({ open }), []);

  return (
    <ToastContext.Provider value={contextValue}>
      {props.children}

      {createPortal(
        <div 
          className={`toasts-isolated-wrapper ${isDarkMode ? 'dark' : 'light'}`}
        >
          {toasts.map((toast) => (
            <Toast key={toast.id} close={() => close(toast.id)} type={toast.type}>
              {toast.content}
            </Toast>
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
};


// import React, { useState, useMemo, ReactNode } from 'react';
// import { createPortal } from 'react-dom';
// import { v4 as uuidv4 } from 'uuid';
// import { ToastContext } from '../context/ToastContext';
// import { Toast } from '../components/common/toast/Toast';
// import { useAppSelector } from '../redux';

// type ToastType = 'success' | 'error' | 'warning' | 'info';

// interface ToastItem {
//   id: string;
//   content: string;
//   type: ToastType;
// }

// interface ToastProviderProps {
//   children: ReactNode;
// }

// export const ToastProvider: React.FC<ToastProviderProps> = (props) => {
//   const [toasts, setToasts] = useState<ToastItem[]>([]);
//   const isDarkMode = useAppSelector(state => state.global.isDarkMode);
  
//   const open = (content: string, type: ToastType) =>
//     setToasts((currentToasts) => [
//       ...currentToasts,
//       { id: uuidv4(), content, type },
//     ]);
  
//   const close = (id: string) =>
//     setToasts((currentToasts) =>
//       currentToasts.filter((toast) => toast.id !== id)
//     );
  
//   const contextValue = useMemo(() => ({ open }), []);

//   return (
//     <ToastContext.Provider value={contextValue}>
//       {props.children}

//       {createPortal(
//         <div className={`toasts-wrapper ${isDarkMode ? 'dark' : 'light'}`}>
//           {toasts.map((toast) => (
//             <Toast key={toast.id} close={() => close(toast.id)} type={toast.type}>
//               {toast.content}
//             </Toast>
//           ))}
//         </div>,
//         document.body
//       )}
//     </ToastContext.Provider>
//   );
// };


// // import React, { useState, useMemo, ReactNode } from 'react';
// // import { createPortal } from 'react-dom';
// // import { v4 as uuidv4 } from 'uuid';
// // import { ToastContext } from '../context/ToastContext';
// // import { Toast } from '../components/common/toast/Toast';

// // type ToastType = 'success' | 'error' | 'warning' | 'info';

// // interface ToastItem {
// //   id: string;
// //   content: string;
// //   type: ToastType;
// // }

// // interface ToastProviderProps {
// //   children: ReactNode;
// // }

// // export const ToastProvider: React.FC<ToastProviderProps> = (props) => {
// //   const [toasts, setToasts] = useState<ToastItem[]>([]);
  
// //   const open = (content: string, type: ToastType) =>
// //     setToasts((currentToasts) => [
// //       ...currentToasts,
// //       { id: uuidv4(), content, type },
// //     ]);
  
// //   const close = (id: string) =>
// //     setToasts((currentToasts) =>
// //       currentToasts.filter((toast) => toast.id !== id)
// //     );
  
// //   const contextValue = useMemo(() => ({ open }), []);

// //   return (
// //     <ToastContext.Provider value={contextValue}>
// //       {props.children}

// //       {createPortal(
// //         <div className="toasts-wrapper">
// //           {toasts.map((toast) => (
// //             <Toast key={toast.id} close={() => close(toast.id)} type={toast.type}>
// //               {toast.content}
// //             </Toast>
// //           ))}
// //         </div>,
// //         document.body
// //       )}
// //     </ToastContext.Provider>
// //   );
// // };



// // import React, { useState, useMemo, ReactNode } from 'react';
// // import { createPortal } from 'react-dom';
// // import { ToastContext } from '../context/ToastContext';
// // import { Toast } from '../components/common/toast/Toast';

// // interface ToastItem {
// //   id: string;
// //   content: string;
// //   type: string;
// // }

// // // Create a random ID
// // function generateUEID(): string {
// //   let first = (Math.random() * 46656) | 0;
// //   let second = (Math.random() * 46656) | 0;
// //   first = ('000' + first.toString(36)).slice(-3);
// //   second = ('000' + second.toString(36)).slice(-3);

// //   return first + second;
// // }

// // interface ToastProviderProps {
// //   children: ReactNode;
// // }

// // export const ToastProvider: React.FC<ToastProviderProps> = (props) => {
// //   const [toasts, setToasts] = useState<ToastItem[]>([]);
// //   const open = (content: string, type: string) =>
// //     setToasts((currentToasts) => [
// //       ...currentToasts,
// //       { id: generateUEID(), content, type },
// //     ]);
// //   const close = (id: string) =>
// //     setToasts((currentToasts) =>
// //       currentToasts.filter((toast) => toast.id !== id)
// //     );
// //   const contextValue = useMemo(() => ({ open }), []);

// //   return (
// //     <ToastContext.Provider value={contextValue}>
// //       {props.children}

// //       {createPortal(
// //         <div className="toasts-wrapper">
// //           {toasts.map((toast) => (
// //             <Toast key={toast.id} close={() => close(toast.id)} type={toast.type}>
// //               {toast.content}
// //             </Toast>
// //           ))}
// //         </div>,
// //         document.body
// //       )}
// //     </ToastContext.Provider>
// //   );
// // };