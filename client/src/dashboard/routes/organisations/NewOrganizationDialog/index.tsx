import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  TextField, 
  Select, 
  MenuItem, 
  InputLabel, 
  FormControl,
  Stack,
  Typography,
  CircularProgress,
  useTheme
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";

interface NewOrganizationDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: {
    name: string;
    type: string;
    description?: string;
    address?: string;
  }) => Promise<void>;
  isDarkMode?: boolean;
}

const organizationTypes = [
  { value: "COORDINATOR", label: "Coordinateur (OCHA, Clusters)" },
  { value: "IMPLEMENTER", label: "Opérateur (ONG, Agences)" },
  { value: "DONOR", label: "Bailleur" },
  { value: "GOVERNMENT", label: "Autorités gouvernementales" }
];

const validationSchema = Yup.object({
  name: Yup.string().required("Le nom est obligatoire"),
  type: Yup.string().required("Le type est obligatoire"),
  description: Yup.string(),
  address: Yup.string()
});

const NewOrganizationDialog = ({ open, onClose, onSubmit, isDarkMode = false }: NewOrganizationDialogProps) => {
  const theme = useTheme();
  
  const inputStyles = {
    '& .MuiInputBase-root': {
      bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.background.paper,
      color: isDarkMode ? theme.palette.grey[100] : theme.palette.text.primary,
    },
    '& .MuiInputLabel-root': {
      color: isDarkMode ? theme.palette.grey[400] : theme.palette.text.secondary,
    },
    '& .MuiOutlinedInput-root': {
      '& fieldset': {
        borderColor: isDarkMode ? theme.palette.grey[700] : theme.palette.grey[300],
      },
      '&:hover fieldset': {
        borderColor: isDarkMode ? theme.palette.grey[600] : theme.palette.grey[400],
      },
      '&.Mui-focused fieldset': {
        borderColor: theme.palette.primary.main,
      },
    },
    '& .MuiSvgIcon-root': {
      color: isDarkMode ? theme.palette.grey[400] : theme.palette.action.active,
    },
    '& .MuiFormHelperText-root': {
      color: isDarkMode ? theme.palette.grey[500] : theme.palette.text.secondary,
    }
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      type: "COORDINATOR",
      description: "",
      address: ""
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      const loadingToast = toast.loading('Création en cours...');
      try {
        await onSubmit(values);
        toast.success("Organisation créée avec succès");
        resetForm();
        onClose();
      } catch (error) {
        toast.error("Erreur lors de la création");
        console.error("Erreur création organisation:", error);
      } finally {
        toast.dismiss(loadingToast);
        setSubmitting(false);
      }
    }
  });

  return (
    <Dialog 
      open={open} 
      onClose={() => {
        formik.resetForm();
        onClose();
      }}
      fullWidth 
      maxWidth="sm"
      PaperProps={{
        sx: {
          bgcolor: isDarkMode ? theme.palette.grey[900] : theme.palette.background.paper,
          backgroundImage: 'none'
        }
      }}
    >
      <DialogTitle sx={{ 
        bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100],
        borderBottom: `1px solid ${isDarkMode ? theme.palette.divider : theme.palette.grey[200]}`
      }}>
        <Typography variant="h6" color={isDarkMode ? theme.palette.grey[100] : 'text.primary'}>
          Nouvelle Organisation
        </Typography>
        <Typography variant="caption" color={isDarkMode ? theme.palette.grey[400] : 'text.secondary'}>
          Remplissez les informations de base
        </Typography>
      </DialogTitle>
      
      <form onSubmit={formik.handleSubmit}>
        <DialogContent dividers sx={{ bgcolor: isDarkMode ? theme.palette.grey[900] : theme.palette.background.paper }}>
          <Stack spacing={3}>
            <TextField
              fullWidth
              id="name"
              name="name"
              label="Nom officiel"
              value={formik.values.name}
              onChange={formik.handleChange}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              autoFocus
              sx={inputStyles}
              InputLabelProps={{
                shrink: true,
              }}
            />
            
            <FormControl fullWidth sx={inputStyles}>
              <InputLabel id="type-label">Type d'organisation</InputLabel>
              <Select
                labelId="type-label"
                id="type"
                name="type"
                value={formik.values.type}
                onChange={formik.handleChange}
                label="Type d'organisation"
                MenuProps={{
                  PaperProps: {
                    sx: {
                      bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.background.paper,
                      color: isDarkMode ? theme.palette.grey[100] : theme.palette.text.primary,
                      '& .MuiMenuItem-root': {
                        '&:hover': {
                          bgcolor: isDarkMode ? theme.palette.grey[700] : theme.palette.grey[100]
                        }
                      }
                    }
                  }
                }}
              >
                {organizationTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <TextField
              fullWidth
              id="description"
              name="description"
              label="Description (optionnel)"
              multiline
              rows={3}
              value={formik.values.description}
              onChange={formik.handleChange}
              sx={inputStyles}
              InputLabelProps={{
                shrink: true,
              }}
            />
            
            <TextField
              fullWidth
              id="address"
              name="address"
              label="Adresse du siège (optionnel)"
              value={formik.values.address}
              onChange={formik.handleChange}
              sx={inputStyles}
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Stack>
        </DialogContent>
        
        <DialogActions sx={{ 
          p: 2,
          bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100],
          borderTop: `1px solid ${isDarkMode ? theme.palette.divider : theme.palette.grey[200]}`
        }}>
          <Button 
            onClick={() => {
              formik.resetForm();
              onClose();
            }}
            sx={{ color: isDarkMode ? theme.palette.grey[300] : 'text.secondary' }}
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={formik.isSubmitting}
            startIcon={formik.isSubmitting ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{
              bgcolor: theme.palette.primary.main,
              '&:hover': {
                bgcolor: theme.palette.primary.dark
              }
            }}
          >
            {formik.isSubmitting ? "Création..." : "Créer l'organisation"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default NewOrganizationDialog;



// import { 
//   Dialog, 
//   DialogTitle, 
//   DialogContent, 
//   DialogActions, 
//   Button, 
//   TextField, 
//   Select, 
//   MenuItem, 
//   InputLabel, 
//   FormControl,
//   Stack,
//   Typography,
//   CircularProgress,
//   useTheme
// } from "@mui/material";
// import { useFormik } from "formik";
// import * as Yup from "yup";
// import toast from "react-hot-toast";

// interface NewOrganizationDialogProps {
//   open: boolean;
//   onClose: () => void;
//   onSubmit: (values: {
//     name: string;
//     type: string;
//     description?: string;
//     address?: string;
//   }) => Promise<void>;
//   isDarkMode?: boolean;
// }

// const organizationTypes = [
//   { value: "COORDINATOR", label: "Coordinateur (OCHA, Clusters)" },
//   { value: "IMPLEMENTER", label: "Opérateur (ONG, Agences)" },
//   { value: "DONOR", label: "Bailleur" },
//   { value: "GOVERNMENT", label: "Autorités gouvernementales" }
// ];

// const validationSchema = Yup.object({
//   name: Yup.string().required("Le nom est obligatoire"),
//   type: Yup.string().required("Le type est obligatoire"),
//   description: Yup.string(),
//   address: Yup.string()
// });

// const NewOrganizationDialog = ({ open, onClose, onSubmit, isDarkMode = false }: NewOrganizationDialogProps) => {
//   const theme = useTheme();
  
//   const inputStyles = {
//     '& .MuiInputBase-root': {
//       bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.background.paper,
//       color: isDarkMode ? theme.palette.grey[100] : theme.palette.text.primary,
//     },
//     '& .MuiInputLabel-root': {
//       color: isDarkMode ? theme.palette.grey[400] : theme.palette.text.secondary,
//     },
//     '& .MuiOutlinedInput-root': {
//       '& fieldset': {
//         borderColor: isDarkMode ? theme.palette.grey[700] : theme.palette.grey[300],
//       },
//       '&:hover fieldset': {
//         borderColor: isDarkMode ? theme.palette.grey[600] : theme.palette.grey[400],
//       },
//       '&.Mui-focused fieldset': {
//         borderColor: theme.palette.primary.main,
//       },
//     },
//     '& .MuiSvgIcon-root': { // Icône du Select
//       color: isDarkMode ? theme.palette.grey[400] : theme.palette.action.active,
//     },
//     '& .MuiFormHelperText-root': {
//       color: isDarkMode ? theme.palette.grey[500] : theme.palette.text.secondary,
//     }
//   };

//   const formik = useFormik({
//     initialValues: {
//       name: "",
//       type: "COORDINATOR",
//       description: "",
//       address: ""
//     },
//     validationSchema,
//     onSubmit: async (values, { setSubmitting }) => {
//       try {
//         await onSubmit(values);
//         toast.success("Organisation créée avec succès");
//         onClose();
//       } catch (error) {
//         toast.error("Erreur lors de la création");
//         console.error("Erreur création organisation:", error);
//       } finally {
//         setSubmitting(false);
//       }
//     }
//   });

//   return (
//     <Dialog 
//       open={open} 
//       onClose={() => {
//         formik.resetForm();
//         onClose();
//       }}
//       fullWidth 
//       maxWidth="sm"
//       PaperProps={{
//         sx: {
//           bgcolor: isDarkMode ? theme.palette.grey[900] : theme.palette.background.paper,
//           backgroundImage: 'none'
//         }
//       }}
//     >
//       <DialogTitle sx={{ 
//         bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100],
//         borderBottom: `1px solid ${isDarkMode ? theme.palette.divider : theme.palette.grey[200]}`
//       }}>
//         <Typography variant="h6" color={isDarkMode ? theme.palette.grey[100] : 'text.primary'}>
//           Nouvelle Organisation
//         </Typography>
//         <Typography variant="caption" color={isDarkMode ? theme.palette.grey[400] : 'text.secondary'}>
//           Remplissez les informations de base
//         </Typography>
//       </DialogTitle>
      
//       <form onSubmit={formik.handleSubmit}>
//         <DialogContent dividers sx={{ bgcolor: isDarkMode ? theme.palette.grey[900] : theme.palette.background.paper }}>
//           <Stack spacing={3}>
//             <TextField
//               fullWidth
//               id="name"
//               name="name"
//               label="Nom officiel"
//               value={formik.values.name}
//               onChange={formik.handleChange}
//               error={formik.touched.name && Boolean(formik.errors.name)}
//               helperText={formik.touched.name && formik.errors.name}
//               autoFocus
//               sx={inputStyles}
//               InputLabelProps={{
//                 shrink: true,
//               }}
//             />
            
//             <FormControl fullWidth sx={inputStyles}>
//               <InputLabel id="type-label">Type d'organisation</InputLabel>
//               <Select
//                 labelId="type-label"
//                 id="type"
//                 name="type"
//                 value={formik.values.type}
//                 onChange={formik.handleChange}
//                 label="Type d'organisation"
//                 MenuProps={{
//                   PaperProps: {
//                     sx: {
//                       bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.background.paper,
//                       color: isDarkMode ? theme.palette.grey[100] : theme.palette.text.primary,
//                       '& .MuiMenuItem-root': {
//                         '&:hover': {
//                           bgcolor: isDarkMode ? theme.palette.grey[700] : theme.palette.grey[100]
//                         }
//                       }
//                     }
//                   }
//                 }}
//               >
//                 {organizationTypes.map((type) => (
//                   <MenuItem key={type.value} value={type.value}>
//                     {type.label}
//                   </MenuItem>
//                 ))}
//               </Select>
//             </FormControl>
            
//             <TextField
//               fullWidth
//               id="description"
//               name="description"
//               label="Description (optionnel)"
//               multiline
//               rows={3}
//               value={formik.values.description}
//               onChange={formik.handleChange}
//               sx={inputStyles}
//               InputLabelProps={{
//                 shrink: true,
//               }}
//             />
            
//             <TextField
//               fullWidth
//               id="address"
//               name="address"
//               label="Adresse du siège (optionnel)"
//               value={formik.values.address}
//               onChange={formik.handleChange}
//               sx={inputStyles}
//               InputLabelProps={{
//                 shrink: true,
//               }}
//             />
//           </Stack>
//         </DialogContent>
        
//         <DialogActions sx={{ 
//           p: 2,
//           bgcolor: isDarkMode ? theme.palette.grey[800] : theme.palette.grey[100],
//           borderTop: `1px solid ${isDarkMode ? theme.palette.divider : theme.palette.grey[200]}`
//         }}>
//           <Button 
//             onClick={() => {
//               formik.resetForm();
//               onClose();
//             }}
//             sx={{ color: isDarkMode ? theme.palette.grey[300] : 'text.secondary' }}
//           >
//             Annuler
//           </Button>
//           <Button 
//             type="submit" 
//             variant="contained" 
//             disabled={formik.isSubmitting}
//             startIcon={formik.isSubmitting ? <CircularProgress size={20} color="inherit" /> : null}
//             sx={{
//               bgcolor: theme.palette.primary.main,
//               '&:hover': {
//                 bgcolor: theme.palette.primary.dark
//               }
//             }}
//           >
//             {formik.isSubmitting ? "Création..." : "Créer l'organisation"}
//           </Button>
//         </DialogActions>
//       </form>
//     </Dialog>
//   );
// };

// export default NewOrganizationDialog;

