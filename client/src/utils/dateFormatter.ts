export const formatFrenchDate = (
  dateString?: string | Date,
  showTime: boolean = false
): string => {
  if (!dateString) return 'Non défini';
  
  const date = new Date(dateString);
  
  // Ajustement pour le fuseau horaire UTC
  const adjustedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
  
  const options: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  };
  
  if (showTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  
  return adjustedDate.toLocaleDateString('fr-FR', options);
};


// export const formatFrenchDate = (dateString?: string): string => {
//   if (!dateString) return 'Non défini';
  
//   const date = new Date(dateString);
//   return date.toLocaleDateString('fr-FR', {
//     day: '2-digit',
//     month: '2-digit',
//     year: 'numeric'
//   });
// };