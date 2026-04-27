import { getName, getPdseCode, getRole } from '@/services/authStorage';
import { useFetchAttendanceMutation } from '@/services/fetchAttendance.api';
import { useGetPdsmTeamListQuery } from '@/services/fetchPdsmTeam';
import { CalendarDays, Timer } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../constants';
import DashboardCard from './DashboardCard';
import SectionHeader from './SectionHeader';

const CalendarDaysIcon = CalendarDays as any;
const TimerIcon = Timer as any;

interface AttendanceData {
  name: string;
  isMe: boolean;
  isPdse?: boolean;
  daysAttended: number | null;
  totalDays: number | null;
  leavesTaken: number | null;
}

interface MyAttendanceCardProps {
  dateRange: string;
  /** When provided, shows attendance only for this user code (used when viewing a team member's dashboard) */
  targetUserCode?: string;
}

const MyAttendanceCard = ({ dateRange, targetUserCode }: MyAttendanceCardProps) => {
  const [fetchAttendance, { isLoading: isFetchingSelf }] = useFetchAttendanceMutation();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const [userCode, setUserCode] = useState<string>('');
  const [monthLabel, setMonthLabel] = useState('');
  const [attendanceList, setAttendanceList] = useState<AttendanceData[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);

  // Fetch team list only if PDSM
  const { data: teamData, isLoading: isLoadingTeam } = useGetPdsmTeamListQuery(
    {
      userCode,
      role: 'PDSM',
      fetchType: 'child'
    },
    { skip: userRole !== 'PDSM' || !userCode }
  );
  const getDateByFilter = (range: string) => {
    const date = new Date();

    if (range === "Last Month") {
      date.setMonth(date.getMonth() - 1);
    }

    return date;
  };

  const updateMonthLabel = (dateRange: string) => {
    const date = getDateByFilter(dateRange);

    setMonthLabel(
      date.toLocaleString("en-US", {
        month: "long",
        year: "numeric",
      })
    );
  };
  useEffect(() => {
    const init = async () => {
      // When viewing a specific team member, skip auth and use the provided code directly
      if (targetUserCode) {
        setUserCode(targetUserCode);
        setUserRole('PDSE'); // treat as PDSE so only single-user UI is shown
        updateMonthLabel(dateRange);
        return;
      }

      const role = await getRole();
      const name = await getName();
      const code = await getPdseCode();
      setUserRole(role);
      setUserName(name);
      setUserCode(code || '');
      updateMonthLabel(dateRange);
    };
    init();
  }, [dateRange, targetUserCode]);

  useEffect(() => {
    const loadAllAttendance = async () => {
      if (!userCode) return;

      try {
        const now = new Date();
        const month = now.getMonth() + (dateRange === "This Month" ? 1 : 0);
        const year = now.getFullYear();

        // --- Viewing a specific team member (from TeamMemberDetailScreen) ---
        // Show only that member's attendance; skip team list entirely.
        if (targetUserCode) {
          const res = await fetchAttendance({ userCode: targetUserCode, month, year }).unwrap();
          const userData = res?.data?.[targetUserCode];
          setAttendanceList([{
            name: '',
            isMe: false,
            daysAttended: userData?.totalPresentDaysInMonth ?? null,
            totalDays: userData?.totalDaysInMonth ?? null,
            leavesTaken: Array.isArray(userData?.absentDates) ? userData.absentDates.length : 0,
          }]);
          return;
        }

        // --- Normal flow (self + optional team) ---
        const resSelf = await fetchAttendance({ userCode, month, year }).unwrap();
        const userDataSelf = resSelf?.data?.[userCode];

        const selfRecord: AttendanceData = {
          name: `${userName} (Me)`,
          isMe: true,
          daysAttended: userDataSelf?.totalPresentDaysInMonth ?? null,
          totalDays: userDataSelf?.totalDaysInMonth ?? null,
          leavesTaken: Array.isArray(userDataSelf?.absentDates) ? userDataSelf.absentDates.length : 0,
        };

        if (userRole === 'PDSE' || userRole !== 'PDSM') {
          setAttendanceList([selfRecord]);
          return;
        }

        let list: AttendanceData[] = [selfRecord];

        // If logged-in user is PDSM, fetch team attendance too
        if (userRole === 'PDSM' && teamData?.teamUsers) {
          setIsLoadingMembers(true);
          const teamMembers = teamData.teamUsers || [];

          const attendancePromises = teamMembers.map(async (member: any) => {
            try {
              const res = await fetchAttendance({
                userCode: member.teamCode,
                month,
                year
              }).unwrap();
              const mData = res?.data?.[member.teamCode];
              return {
                name: member.teamName || 'PDSE',
                isMe: false,
                isPdse: true,
                daysAttended: mData?.totalPresentDaysInMonth ?? null,
                totalDays: mData?.totalDaysInMonth ?? null,
                leavesTaken: Array.isArray(mData?.absentDates) ? mData.absentDates.length : 0,
              };
            } catch (err) {
              console.log('err :>> ', err);
              return {
                name: member.teamName || 'PDSE',
                isMe: false,
                isPdse: true,
                daysAttended: null,
                totalDays: null,
                leavesTaken: null,
              };
            }
          });

          const teamAttendanceResults = await Promise.all(attendancePromises);
          list = [...list, ...teamAttendanceResults];
          setIsLoadingMembers(false);
        }

        setAttendanceList(list);
      } catch (err) {
        console.error('Fetch All Attendance Error:', err);
      }
    };

    if (userCode && (targetUserCode || userRole !== 'PDSM' || teamData)) {
      loadAllAttendance();
    }
  }, [userCode, userRole, teamData, dateRange, targetUserCode]);

  const renderMemberRow = (item: AttendanceData, index: number) => {
    let daysDisplay;

    if (item.daysAttended === null) {
      daysDisplay = '--';
    } else if (item.totalDays === null) {
      daysDisplay = `${item.daysAttended}`;
    } else {
      daysDisplay = `${item.daysAttended}/${item.totalDays}`;
    }

    const leavesDisplay =
      item.leavesTaken === null ? '--' : `${item.leavesTaken}`;

    return (
      <View key={index} style={styles.userBlock}>
        <View style={styles.nameHeader}>
          <Text style={styles.userName}>{item.name}</Text>
          {item.isPdse && (
            <View style={styles.pdseTag}>
              <Text style={styles.pdseTagText}>PDSE</Text>
            </View>
          )}
        </View>

        <View style={styles.metricsBar}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Days Attended</Text>
            <Text style={styles.metricValue}>{daysDisplay}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Leaves Taken</Text>
            <Text style={styles.metricValue}>{leavesDisplay}</Text>
          </View>
        </View>

        {index < attendanceList.length - 1 && <View style={styles.separator} />}
      </View>
    );
  };

  const renderPdseUI = () => {
    const self = attendanceList[0];
    if (!self) return null;

    let daysDisplay;

    if (self.daysAttended === null) {
      daysDisplay = '--';
    } else if (self.totalDays === null) {
      daysDisplay = `${self.daysAttended}`;
    } else {
      daysDisplay = `${self.daysAttended}/${self.totalDays}`;
    }

    const leavesDisplay = self.leavesTaken === null ? '--' : `${self.leavesTaken}`;

    return (
      <View style={styles.oldAttendanceRow}>
        <View style={styles.oldAttendanceCard}>
          <View style={styles.iconLeftRow}>
            <CalendarDaysIcon size={28} color={COLORS.black} />
            <View style={styles.attendanceTextCol}>
              <Text style={styles.oldAttendanceValue}>{daysDisplay}</Text>
              <Text style={styles.oldAttendanceLabel}>Days Attended</Text>
            </View>
          </View>
        </View>
        <View style={styles.oldAttendanceCard}>
          <View style={styles.iconLeftRow}>
            <TimerIcon size={28} color={COLORS.black} />
            <View style={styles.attendanceTextCol}>
              <Text style={styles.oldAttendanceValue}>{leavesDisplay}</Text>
              <Text style={styles.oldAttendanceLabel}>Days Absent</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const isLoading = isFetchingSelf || isLoadingTeam || isLoadingMembers;

  const renderUI = () => {
    return userRole === 'PDSM' ? (
      <View style={styles.listContainer}>
        {attendanceList.map((item, index) => renderMemberRow(item, index))}
      </View>
    ) : (
      renderPdseUI()
    );
  };

  return (
    <DashboardCard>
      <SectionHeader title={userRole === 'PDSM' ? "Attendance" : "My Attendance"} rightText="View Details" onPressRight={() => { }} />
      <Text style={styles.monthLabel}>{monthLabel}</Text>

      {isLoading && attendanceList.length === 0 ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="small" color={COLORS.primary ?? '#1E1E1E'} />
        </View>
      ) : (
        renderUI()
      )}
    </DashboardCard>
  );
};

const styles = StyleSheet.create({
  monthLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 16,
    marginTop: 2,
  },
  listContainer: {
    borderWidth: 1,
    borderColor: '#F0F0F0',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FFFFFF',
  },
  userBlock: {
    marginBottom: 12,
  },
  nameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1E1E',
  },
  pdseTag: {
    backgroundColor: '#FFF4E5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  pdseTagText: {
    fontSize: 10,
    color: '#FF9500',
    fontWeight: '600',
  },
  metricsBar: {
    flexDirection: 'row',
    backgroundColor: '#F7F8FA',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  metricItem: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1E1E',
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 16,
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginTop: 16,
  },
  loaderWrap: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  // Old Styles for PDSE
  oldAttendanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  oldAttendanceCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    alignItems: 'center',
    paddingVertical: 16,
    marginHorizontal: 4,
  },
  iconLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendanceTextCol: {
    marginLeft: 12,
  },
  oldAttendanceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  oldAttendanceLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 2,
  },
});

export default MyAttendanceCard;
