import { getPdseCode, getRole } from '@/services/authStorage';
import { useGetPdsmTeamListQuery } from '@/services/fetchPdsmTeam';
import { useEffect, useMemo, useState } from 'react';

export const getDateRange = (filter: string): { startDate: string; endDate: string } => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  if (filter === 'Last Month') {
    const firstDay = new Date(year, month - 1, 1);
    const lastDayOfLastMonth = new Date(year, month, 0);
    return {
      startDate: formatDate(firstDay),
      endDate: formatDate(lastDayOfLastMonth),
    };
  }

  // Default: This Month
  const firstDay = new Date(year, month, 1);
  return {
    startDate: formatDate(firstDay),
    endDate: formatDate(now),
  };
};

/**
 * @param dateRange        "This Month" | "Last Month"
 * @param selectedTeamMember  Selected team member name (PDSM flow)
 * @param overrideUserCode    When provided, bypasses authStorage and uses this code directly.
 *                            Treats the session as PDSE so no team aggregation occurs.
 */
export const useDashboardParams = (
  dateRange: string = "This Month",
  selectedTeamMember: string = "Entire Team",
  overrideUserCode?: string,
) => {
  const [userRole, setUserRole] = useState<string | null>(overrideUserCode ? 'PDSE' : null);
  const [userCode, setUserCode] = useState<string>(overrideUserCode || '');

  useEffect(() => {
    // If an override is provided we skip authStorage entirely
    if (overrideUserCode) {
      setUserCode(overrideUserCode);
      setUserRole('PDSE');
      return;
    }

    const init = async () => {
      const role = await getRole();
      const code = await getPdseCode();
      setUserRole(role);
      setUserCode(code || '');
    };
    init();
  }, [overrideUserCode]);

  const { data: teamData } = useGetPdsmTeamListQuery(
    {
      userCode,
      role: 'PDSM',
      fetchType: 'child'
    },
    // Skip team fetch when overriding (we only care about one specific user)
    { skip: !['PDSM', 'HGPD', 'TPSM', 'TDSM'].includes(userRole || '') || !userCode || Boolean(overrideUserCode) }
  );

  const targetCode = useMemo(() => {
    if (!userCode || !userRole) return '';

    // Override mode: return the specific user's code directly
    if (overrideUserCode) return overrideUserCode;

    if (['PDSM', 'HGPD', 'TPSM', 'TDSM'].includes(userRole)) {
      if (selectedTeamMember === 'Entire Team') {
        if (teamData?.teamUsers && teamData.teamUsers.length > 0) {
          // As per external requirements, pass both the logged-in supervisor's code and all child PDSE codes
          // comma separated (e.g., "500031-01-EMP-3,1-5464722258")
          const childCodes = teamData.teamUsers.map((m: any) => m.teamCode);
          return [userCode, ...childCodes].filter(Boolean).join(',');
        }
        return userCode;
      } else {
        if (selectedTeamMember.includes('(Me)')) return userCode;
        const member = teamData?.teamUsers?.find((m: any) => m.teamName === selectedTeamMember || m.teamCode === selectedTeamMember);
        return member?.teamCode || userCode;
      }
    }
    return userCode;
  }, [userCode, userRole, teamData, selectedTeamMember, overrideUserCode]);

  const { startDate, endDate } = useMemo(() => getDateRange(dateRange), [dateRange]);

  return {
    userRole,
    userCode,
    targetCode,
    startDate,
    endDate,
    teamData,
    isLoadingParams: !userCode || !userRole
  };
};
