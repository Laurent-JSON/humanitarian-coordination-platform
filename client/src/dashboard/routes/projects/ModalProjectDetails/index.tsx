import {
  Dialog,
  DialogTitle,
  DialogContent,
  Avatar,
  useTheme,
  Divider,
} from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  User, Phone, Mail, Calendar, MapPin, Activity, CheckCircle,
} from 'lucide-react';
import { useAppSelector } from '../../../../redux';
import { formatFrenchDate } from "../../../../utils/dateFormatter";

interface Props {
  open: boolean;
  onClose: () => void;
  project: any;
}

export default function ModalProjectDetails({ open, onClose, project }: Props) {
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const theme = useTheme();

  if (!project) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle className="text-lg font-semibold dark:text-white text-gray-800">
          Chargement du projet...
        </DialogTitle>
        <DialogContent>
          <p className="text-sm text-gray-500 dark:text-gray-300">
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
    projectOwner,
    stats,
  } = project;

  // const chartData = [
  //   { name: 'Jan', interventions: 0 },
  //   { name: 'Fév', interventions: 0 },
  //   { name: 'Mars', interventions: stats?.interventionsCount ?? 0 },
  //   { name: 'Avr', interventions: 0 },
  // ];

  // Remplacer seulement la déclaration de chartData par :
  const chartData = stats?.interventionsByLastMonths?.map(item => ({
    name: item.month.substring(0, 3), // Garde les 3 premières lettres du mois
    interventions: item.count
  })) || [
    { name: 'Jan', interventions: 0 },
    { name: 'Fév', interventions: 0 },
    { name: 'Mar', interventions: 0 },
    { name: 'Avr', interventions: 0 },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        className: isDarkMode
          ? 'bg-dark-bg text-gray-200'
          : 'bg-white text-gray-900',
      }}
    >
      <DialogTitle
        className={`text-2xl font-bold px-6 pt-6 pb-0 ${
          isDarkMode
            ? 'bg-dark-bg text-gray-100'
            : 'bg-white text-gray-900'
        }`}
      >
        {title}
      </DialogTitle>


      <DialogContent className={`px-6 pb-6 pt-4 ${
        isDarkMode ? 'bg-dark-bg text-gray-200' : 'bg-white text-gray-900'
      }`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Section gauche - Infos principales */}
          <div className="space-y-6">
            <section>
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Description</h4>
              <p className="mt-1 text-gray-800 dark:text-gray-200 text-justify">{description}</p>
            </section>

            <Divider className="dark:border-gray-700" />

            <section>
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Gestionnaire</h4>
              <div className="flex items-center gap-4 mt-2">
                <Avatar src={projectOwner?.profilePictureUrl || ''}>
                  {projectOwner?.fullName?.[0] ?? ''}
                </Avatar>
                <div className="space-y-1">
                  <p className="flex items-center gap-2 text-gray-800 dark:text-gray-200"><User size={16} /> {projectOwner?.fullName}</p>
                  <p className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Phone size={16} /> {projectOwner?.phone}</p>
                  <p className="flex items-center gap-2 text-gray-600 dark:text-gray-400"><Mail size={16} /> {projectOwner?.userCredential?.email}</p>
                </div>
              </div>
            </section>

            <Divider className="dark:border-gray-700" />

            <section>
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Période & Statut</h4>
              <p className="flex items-center gap-2 text-gray-800 dark:text-gray-200 mt-2">
                <Calendar size={16} /> {formatFrenchDate(startDate)} → {formatFrenchDate(endDate)}
              </p>
              <p className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
                <Activity size={16} /> {stats?.isActive ? 'Actif' : 'Inactif'}
              </p>
            </section>
          </div>

          {/* Section droite - Stats + Graph */}
          <div className="md:col-span-2 space-y-6">
            <section>
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase">Statistiques</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-3 text-sm text-gray-800 dark:text-gray-200">
                <p className="flex items-center gap-2"><CheckCircle size={16} /> {stats?.interventionsCount} interventions</p>
                <p className="flex items-center gap-2"><MapPin size={16} /> {stats?.zonesCovered} zones couvertes</p>
                <p className="flex items-center gap-2">Durée : {stats?.totalDaysOfIntervention} jrs</p>
                <p className="col-span-2 sm:col-span-1">Avancement : {stats?.progress}%</p>
              </div>
            </section>

            <Divider className="dark:border-gray-700" />

            <section className="h-64">
              <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">Interventions Mensuelles</h4>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke={isDarkMode ? '#ccc' : '#333'} />
                  <YAxis stroke={isDarkMode ? '#ccc' : '#333'} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDarkMode ? theme.palette.grey[900] : '#fff',
                      borderColor: isDarkMode ? '#444' : '#ccc',
                    }}
                  />
                  <Bar dataKey="interventions" fill="#1976d2" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

