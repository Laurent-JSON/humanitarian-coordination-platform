import {
  Dialog,
  DialogTitle,
  DialogContent,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  IconButton,
  Tooltip,
  Box,
  useTheme,
} from '@mui/material';
import {
  User, Phone, Mail, Calendar, MapPin, Activity, Paperclip, X, Trash2, Plus, Save, Upload, Check, Ban
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppSelector } from '../../../redux';
import { formatFrenchDate } from "../../../utils/dateFormatter";
import PerfectScrollbar from 'react-perfect-scrollbar';
import { useIndicatorApi } from '../../../state/axiosApi';
import toast from "react-hot-toast";

interface Props {
  open: boolean;
  onClose: () => void;
  intervention: any;
}

interface Indicator {
  id: number | string; // string pour les indicateurs temporaires
  name: string;
  value: number | string;
  unit?: string;
  isNew?: boolean; // Pour identifier les indicateurs en cours de création
}

export default function ModalInterventionDetails({ open, onClose, intervention }: Props) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const theme = useTheme();
  const [editingCell, setEditingCell] = useState({ rowId: null, field: null });
  const [editedValue, setEditedValue] = useState('');
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { getIndicators, addIndicator, updateIndicator, deleteIndicator } = useIndicatorApi();

  // Charger les indicateurs au montage du composant
  useEffect(() => {
    if (open && intervention?.id) {
      loadIndicators();
    }
  }, [open, intervention?.id]);

  const loadIndicators = async () => {
    setIsLoading(true);
    try {
      const data = await getIndicators(intervention.id);
      setIndicators(data);
    } catch (error) {
      toast.error("Erreur lors du chargement des indicateurs");
      console.error("Erreur:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDoubleClick = (rowId: string, field: string, value: string) => {
    setEditingCell({ rowId, field });
    setEditedValue(value);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => setEditedValue(e.target.value);

  const handleBlur = async () => {
    const { rowId, field } = editingCell;
    if (rowId && field) {
      const updatedIndicators = indicators.map(ind => {
        if (ind.id === rowId) {
          return { ...ind, [field]: editedValue };
        }
        return ind;
      });
      setIndicators(updatedIndicators);
      
      // Sauvegarder en base si ce n'est pas un nouvel indicateur
      if (typeof rowId === 'number') {
        try {
          const indicatorToUpdate = updatedIndicators.find(ind => ind.id === rowId);
          if (indicatorToUpdate) {
            await updateIndicator(rowId, {
              name: indicatorToUpdate.name,
              value: Number(indicatorToUpdate.value),
              unit: indicatorToUpdate.unit
            });
            toast.success("Indicateur mis à jour");
          }
        } catch (error) {
          toast.error("Erreur lors de la mise à jour");
          console.error("Erreur:", error);
        }
      }
    }
    setEditingCell({ rowId: null, field: null });
  };

  const handleAddIndicator = () => {
    const newTempIndicator: Indicator = {
      id: `temp-${Date.now()}`, // ID temporaire
      name: '',
      value: '',
      unit: '',
      isNew: true
    };
    setIndicators([newTempIndicator, ...indicators]);
  };

  const handleSaveNewIndicator = async (tempId: string | number) => {
    const tempIndicator = indicators.find(ind => ind.id === tempId);
    if (!tempIndicator) return;

    // Validation
    if (!tempIndicator.name || tempIndicator.value === '') {
      toast.error("Le nom et la valeur sont obligatoires");
      return;
    }

    try {
      const newIndicator = await addIndicator(intervention.id, {
        name: tempIndicator.name,
        value: Number(tempIndicator.value),
        unit: tempIndicator.unit || undefined
      });

      // Remplacer l'indicateur temporaire par celui de la base
      setIndicators(indicators.map(ind => 
        ind.id === tempId ? { ...newIndicator, value: Number(newIndicator.value) } : ind
      ));
      toast.success("Indicateur ajouté");
    } catch (error) {
      toast.error("Erreur lors de l'ajout");
      console.error("Erreur:", error);
    }
  };

  const handleCancelNewIndicator = (tempId: string | number) => {
    setIndicators(indicators.filter(ind => ind.id !== tempId));
  };

  const handleDeleteIndicator = async (indicatorId: number) => {
    try {
      await deleteIndicator(indicatorId);
      setIndicators(indicators.filter(ind => ind.id !== indicatorId));
      toast.success("Indicateur supprimé");
    } catch (error) {
      toast.error("Erreur lors de la suppression");
      console.error("Erreur:", error);
    }
  };

  const handleUploadFiles = () => {
  toast.loading('Chargement...', { duration: 800 });
  setTimeout(() => {
    toast.dismiss();
    toast('Fonctionnalité à venir', { 
      icon: '🔜',
      duration: 4000
    });
  }, 1000);
};

  if (!intervention) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
          Chargement de l'intervention...
        </DialogTitle>
        <DialogContent>
          <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
            Veuillez patienter pendant le chargement des données.
          </p>
        </DialogContent>
      </Dialog>
    );
  }

  const {
    title,
    description,
    startDate,
    endDate,
    project,
    zone,
    status,
    priorityLevel,
    attachments,
  } = intervention;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        className: isDarkMode ? 'bg-dark-bg text-gray-200' : 'bg-white text-gray-900',
        sx: {
          borderRadius: 2,
          maxHeight: '90vh',
        },
      }}
    >
      <DialogTitle className={`text-2xl font-bold px-6 pt-6 pb-0 ${isDarkMode ? 'bg-dark-bg text-gray-100' : 'bg-white text-gray-900'}`}>
        <div className="flex justify-between items-start">
          <div>
            {title}
            <p className={`text-sm font-normal mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {description || 'Aucune description fournie.'}
            </p>
          </div>
          <IconButton 
            onClick={onClose}
            sx={{
              '&:hover': {
                backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              }
            }}
          >
            <X size={20} className={isDarkMode ? 'text-gray-300' : 'text-gray-600'} />
          </IconButton>
        </div>
      </DialogTitle>

      <DialogContent className={`px-6 pb-6 pt-4 ${isDarkMode ? 'bg-dark-bg text-gray-200' : 'bg-white text-gray-900'}`} sx={{ overflow: 'hidden' }}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ height: '100%' }}>
          {/* Section gauche - Infos principales */}
          <div className="space-y-6">
            <section>
              <h4 className={`text-sm font-semibold uppercase ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Détails</h4>
              <div className="mt-2 space-y-2">
                <p className={`flex items-center gap-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  <Calendar size={16} /> {formatFrenchDate(startDate)} → {formatFrenchDate(endDate)}
                </p>
                <p className={`flex items-center gap-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  <Activity size={16} /> Statut: {status}
                </p>
                <p className={`flex items-center gap-2 ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  Priorité: {priorityLevel}
                </p>
              </div>
            </section>

            <Divider className={isDarkMode ? 'border-gray-700' : ''} />

            <section>
              <h4 className={`text-sm font-semibold uppercase ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Zone concernée</h4>
              <div className="mt-2 space-y-1">
                <p className={isDarkMode ? 'text-gray-200' : 'text-gray-800'}>{zone?.name}</p>
                <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Type: {zone?.type}</p>
                <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>Priorité: {zone?.priorityLevel}</p>
              </div>
            </section>

            <Divider className={isDarkMode ? 'border-gray-700' : ''} />

            <section>
              <h4 className={`text-sm font-semibold uppercase ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Projet lié</h4>
              <div className="mt-2 space-y-1">
                <p className={isDarkMode ? 'text-gray-200' : 'text-gray-800'}>{project?.title}</p>
                <p className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>{project?.description}</p>
              </div>
            </section>
          </div>

          {/* Section droite - Tableau indicateurs + Fichiers joints */}
          <div className="md:col-span-2 space-y-6" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <section style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <div className="flex justify-between items-center">
                <h4 className={`text-sm font-semibold uppercase ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Indicateurs de performance
                </h4>
                <Tooltip title="Ajouter un indicateur" arrow>
                  <IconButton
                    onClick={handleAddIndicator}
                    size="small"
                    sx={{
                      color: isDarkMode ? theme.palette.grey[300] : theme.palette.grey[700],
                      '&:hover': {
                        backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                      }
                    }}
                  >
                    <Plus size={18} />
                  </IconButton>
                </Tooltip>
              </div>

              <Box sx={{ flex: 1, minHeight: 0, mt: 2, position: 'relative' }}>
                <PerfectScrollbar style={{ maxHeight: '100%', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
                  <TableContainer 
                    component={Paper} 
                    sx={{ 
                      height: '100%',
                      backgroundColor: isDarkMode ? '#1a1a1a' : '',
                      '& .MuiTableCell-root': {
                        color: isDarkMode ? theme.palette.grey[300] : '',
                        borderColor: isDarkMode ? theme.palette.grey[700] : ''
                      }
                    }}
                  >
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow sx={{ 
                          backgroundColor: isDarkMode ? '#252525' : '',
                          '& .MuiTableCell-root': {
                            backgroundColor: isDarkMode ? '#252525' : '',
                            color: isDarkMode ? theme.palette.grey[300] : '',
                          }
                        }}>
                          <TableCell>Indicateur</TableCell>
                          <TableCell>Valeur</TableCell>
                          <TableCell>Unité</TableCell>
                          <TableCell align="center">Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={4} align="center">
                              Chargement...
                            </TableCell>
                          </TableRow>
                        ) : indicators.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} align="center">
                              Aucun indicateur défini
                            </TableCell>
                          </TableRow>
                        ) : (
                          indicators.map((ind) => (
                            <TableRow 
                              key={ind.id} 
                              hover 
                              sx={{ 
                                backgroundColor: isDarkMode ? '#1a1a1a' : '',
                                '&:hover': {
                                  backgroundColor: isDarkMode ? '#2a2a2a' : ''
                                }
                              }}
                            >
                              <TableCell 
                                onDoubleClick={() => handleDoubleClick(ind.id, 'name', ind.name)}
                                sx={{ color: isDarkMode ? theme.palette.grey[300] : '' }}
                              >
                                {editingCell.rowId === ind.id && editingCell.field === 'name' ? (
                                  <TextField 
                                    value={editedValue} 
                                    onChange={handleEditChange} 
                                    onBlur={handleBlur} 
                                    size="small" 
                                    fullWidth
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        '& fieldset': {
                                          borderColor: isDarkMode ? theme.palette.grey[700] : '',
                                        },
                                        '&:hover fieldset': {
                                          borderColor: isDarkMode ? theme.palette.grey[500] : '',
                                        },
                                      },
                                      '& .MuiInputBase-input': {
                                        color: isDarkMode ? theme.palette.grey[300] : '',
                                      },
                                    }}
                                  />
                                ) : ind.name}
                              </TableCell>
                              <TableCell 
                                onDoubleClick={() => handleDoubleClick(ind.id, 'value', String(ind.value))}
                                sx={{ color: isDarkMode ? theme.palette.grey[300] : '' }}
                              >
                                {editingCell.rowId === ind.id && editingCell.field === 'value' ? (
                                  <TextField 
                                    value={editedValue} 
                                    onChange={handleEditChange} 
                                    onBlur={handleBlur} 
                                    size="small" 
                                    fullWidth
                                    type="number"
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        '& fieldset': {
                                          borderColor: isDarkMode ? theme.palette.grey[700] : '',
                                        },
                                        '&:hover fieldset': {
                                          borderColor: isDarkMode ? theme.palette.grey[500] : '',
                                        },
                                      },
                                      '& .MuiInputBase-input': {
                                        color: isDarkMode ? theme.palette.grey[300] : '',
                                      },
                                    }}
                                  />
                                ) : ind.value}
                              </TableCell>
                              <TableCell 
                                onDoubleClick={() => handleDoubleClick(ind.id, 'unit', ind.unit || '')}
                                sx={{ color: isDarkMode ? theme.palette.grey[300] : '' }}
                              >
                                {editingCell.rowId === ind.id && editingCell.field === 'unit' ? (
                                  <TextField 
                                    value={editedValue} 
                                    onChange={handleEditChange} 
                                    onBlur={handleBlur} 
                                    size="small" 
                                    fullWidth
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        '& fieldset': {
                                          borderColor: isDarkMode ? theme.palette.grey[700] : '',
                                        },
                                        '&:hover fieldset': {
                                          borderColor: isDarkMode ? theme.palette.grey[500] : '',
                                        },
                                      },
                                      '& .MuiInputBase-input': {
                                        color: isDarkMode ? theme.palette.grey[300] : '',
                                      },
                                    }}
                                  />
                                ) : ind.unit || '-'}
                              </TableCell>
                              <TableCell align="center">
                                {ind.isNew ? (
                                  <>
                                    <Tooltip title="Confirmer" arrow>
                                      <IconButton 
                                        size="small" 
                                        color="success"
                                        onClick={() => handleSaveNewIndicator(ind.id)}
                                      >
                                        <Check size={16} />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Annuler" arrow>
                                      <IconButton 
                                        size="small" 
                                        color="error"
                                        onClick={() => handleCancelNewIndicator(ind.id)}
                                        sx={{ ml: 1 }}
                                      >
                                        <Ban size={16} />
                                      </IconButton>
                                    </Tooltip>
                                  </>
                                ) : (
                                  <Tooltip title="Supprimer">
                                    <IconButton 
                                      size="small" 
                                      color="error"
                                      onClick={() => typeof ind.id === 'number' && handleDeleteIndicator(ind.id)}
                                    >
                                      <Trash2 size={16} className={isDarkMode ? 'text-gray-300' : ''} />
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </PerfectScrollbar>
              </Box>
            </section>

            <Divider className={isDarkMode ? 'border-gray-700' : ''} />

            <section style={{ flex: '0 0 auto' }}>
              <div className="flex justify-between items-center">
                <h4 className={`text-sm font-semibold uppercase ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Fichiers joints
                </h4>
                <Tooltip title="Ajouter des fichiers" arrow>
                  <IconButton
                    onClick={handleUploadFiles}
                    size="small"
                    sx={{
                      color: isDarkMode ? theme.palette.grey[300] : theme.palette.grey[700],
                      '&:hover': {
                        backgroundColor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                      }
                    }}
                  >
                    <Upload size={18} />
                  </IconButton>
                </Tooltip>
              </div>
              <div className="mt-3 flex overflow-x-auto gap-4 pb-2">
                {attachments?.length > 0 ? (
                  attachments.map((att) => (
                    <div 
                      key={att.id} 
                      className={`flex-shrink-0 w-48 p-3 border rounded-lg ${isDarkMode ? 'border-gray-700 bg-[#1a1a1a]' : 'bg-gray-100'}`}
                    >
                      <div className="flex items-center gap-2">
                        <Paperclip size={16} className={isDarkMode ? 'text-gray-300' : 'text-gray-600'} />
                        <p className={`text-sm truncate ${isDarkMode ? 'text-gray-200' : 'text-gray-800'}`}>{att.fileName}</p>
                      </div>
                      <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {new Date(att.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Aucun fichier joint</p>
                )}
              </div>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
