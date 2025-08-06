import { Card } from "@/components/ui/Card";
import { NutrientChart } from "@/components/ui/NutrientChart";
import { Theme } from "@/constants/Theme";
import { useAuthContext } from "@/context/AuthContext";
import { fetchWithToken } from "@/utils/fetch-with-token";
import Feather from "@expo/vector-icons/Feather";
import dayjs from "dayjs";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";

// Mock data
const screenWidth = Dimensions.get("window").width - 32;


const DAYS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

type ProgressAPIResponse = {
  progress: {
    date: Date;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    id: number;
  }[];
  maxCalories: number;
  minCalories: number;
  avgCalories: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
}

export default function ProgressScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<"week" | "month" | "year">("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const [weekDates, setWeekDates] = useState({
    start: new Date(),
    end: new Date(),
  });
  const [data, setData] = useState<ProgressAPIResponse>();
  const [currentMonthIndex, setCurrentMonthIndex] = useState(dayjs().month());
  const [currentYear, setCurrentYear] = useState(dayjs().year());
  const [dataset, setDataset] = useState<any>({
    labels: DAYS,
    datasets: [
      {
        data: Array(7).fill(0),
        color: () => Theme.colors.primary,
        strokeWidth: 2,
      },
    ],
  });

  // Get current week dates
  const getCurrentWeekDates = useCallback(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
    const monday = new Date(today.setDate(diff));

    // Apply week offset
    monday.setDate(monday.getDate() + weekOffset * 7);

    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);

    return {
      start: monday,
      end: sunday,
    };
  }, [weekOffset]);

  useEffect(() => {
    const dates = getCurrentWeekDates();
    setWeekDates(dates);
    (async () => {
      try {
        if (selectedPeriod !== "week") return;

        const response = await fetchWithToken(`meals/progress-weekly?startDate=${dayjs(dates.start).toISOString()}&endDate=${dayjs(dates.end).toISOString()}`);
        if (!response.ok) {
          const error = await response.json();
          console.error("Error fetching progress data:", error);
          throw new Error("Failed to fetch progress data");
        }
        const progressData: ProgressAPIResponse = await response.json();
        setData(progressData);
        setDataset({
          labels: DAYS,
          datasets: [
            {
              data: DAYS.map(day => {
                const item = progressData?.progress.find(item => dayjs(item.date).format("ddd") === day);
                return item ? item.calories : 0;
              }),
              color: () => Theme.colors.primary,
              strokeWidth: 2,
            },
          ],
        });
      } catch (error) {
        console.error("Error fetching progress data:", error);
        Alert.alert("Error", "Failed to load progress data. Please try again later.");
      }
    })();
  }, [weekOffset, getCurrentWeekDates]);

  useEffect(() => {
    (async () => {
      try {
        if (selectedPeriod !== "month") return;

        const response = await fetchWithToken(`meals/progress-monthly?month=${MONTHS[currentMonthIndex]}`);
        if (!response.ok) {
          const error = await response.json();
          console.error("Error fetching progress data:", error);
          throw new Error("Failed to fetch progress data");
        }
        const progressData: ProgressAPIResponse = await response.json();
        setData(progressData);
        setDataset({
          labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
          datasets: [
            {
              data: progressData?.progress?.reduce((acc, item) => {
                const week = Math.floor(dayjs(item.date).date() / 7.1); // 7.1 as 7 days in a week .1 for the last day
                acc[week] = (acc[week] ?? 0) + item.calories;
                return acc;
              }, [0, 0, 0, 0] as number[]) ?? [0, 0, 0, 0],
              color: () => Theme.colors.primary,
              strokeWidth: 2,
            },
          ],
        });
      } catch (error) {
        console.error("Error fetching progress data:", error);
        Alert.alert("Error", "Failed to load progress data. Please try again later.");
      }
    })();
  }, [currentMonthIndex, selectedPeriod]);
  
  useEffect(() => {
    (async () => {
      try {
        if (selectedPeriod !== "year") return;

        const response = await fetchWithToken(`meals/progress-yearly?year=${currentYear}`);
        if (!response.ok) {
          const error = await response.json();
          console.error("Error fetching progress data:", error);
          throw new Error("Failed to fetch progress data");
        }
        const progressData: ProgressAPIResponse = await response.json();
        setData(progressData);
        setDataset({
          labels: MONTHS,
          datasets: [
            {
              data: progressData?.progress?.reduce((acc, item) => {
                const month = dayjs(item.date).month();
                acc[month] = (acc[month] ?? 0) + item.calories;
                return acc;
              }, Array(12).fill(0)) ?? Array(12).fill(0),
              color: () => Theme.colors.primary,
              strokeWidth: 2,
            },
          ],
        });
      } catch (error) {
        console.error("Error fetching progress data:", error);
        Alert.alert("Error", "Failed to load progress data. Please try again later.");
      }
    })();
  }, [currentYear, selectedPeriod]);

  // Navigate between weeks
  const prevWeek = () => setWeekOffset(weekOffset - 1);
  const nextWeek = () => {
    if (weekOffset < 0) {
      setWeekOffset(weekOffset + 1);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Progress</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === "week" && styles.activePeriod,
            ]}
            onPress={() => setSelectedPeriod("week")}
          >
            <Text
              style={[
                styles.periodText,
                selectedPeriod === "week" && styles.activePeriodText,
              ]}
            >
              Week
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === "month" && styles.activePeriod,
            ]}
            onPress={() => setSelectedPeriod("month")}
          >
            <Text
              style={[
                styles.periodText,
                selectedPeriod === "month" && styles.activePeriodText,
              ]}
            >
              Month
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.periodButton,
              selectedPeriod === "year" && styles.activePeriod,
            ]}
            onPress={() => setSelectedPeriod("year")}
          >
            <Text
              style={[
                styles.periodText,
                selectedPeriod === "year" && styles.activePeriodText,
              ]}
            >
              Year
            </Text>
          </TouchableOpacity>
        </View>

        {
          selectedPeriod === "week" && (
            <View style={styles.weekNavigator}>
              <TouchableOpacity onPress={prevWeek}>
                <Feather
                  name="chevron-left"
                  size={24}
                  color={Theme.colors.gray[600]}
                />
              </TouchableOpacity>

              <Text style={styles.dateRange}>
                {dayjs(weekDates.start).format("MMM D")} - {dayjs(weekDates.end).format("MMM D")}
              </Text>

              <TouchableOpacity onPress={nextWeek} disabled={weekOffset === 0}>
                <Feather
                  name="chevron-right"
                  size={24}
                  color={
                    weekOffset < 0 ? Theme.colors.gray[600] : Theme.colors.gray[300]
                  }
                />
              </TouchableOpacity>
            </View>
          )
        }

        {
          selectedPeriod === "month" && (
            <View style={styles.weekNavigator}>
              <TouchableOpacity onPress={() => setCurrentMonthIndex(currentMonthIndex - 1)}>
                <Feather
                  name="chevron-left"
                  size={24}
                  color={Theme.colors.gray[600]}
                />
              </TouchableOpacity>

              <Text style={styles.dateRange}>
                {dayjs().month(currentMonthIndex).startOf("month").format("MMM D")} - {dayjs().month(currentMonthIndex).endOf("month").format("MMM D")}
              </Text>

              <TouchableOpacity onPress={() => setCurrentMonthIndex(currentMonthIndex + 1)}>
                <Feather
                  name="chevron-right"
                  size={24}
                  color={Theme.colors.gray[600]}
                />
              </TouchableOpacity>
            </View>
          )
        }

        {
          selectedPeriod === "year" && (
            <View style={styles.weekNavigator}>
              <TouchableOpacity onPress={() => {
                if (currentYear > 2000) {
                  setCurrentYear(currentYear - 1);
                }
              }}>
                <Feather
                  name="chevron-left"
                  size={24}
                  color={Theme.colors.gray[600]}
                />
              </TouchableOpacity>

              <Text style={styles.dateRange}>
                {currentYear}
              </Text>

              <TouchableOpacity onPress={() => {
                if (currentYear < new Date().getFullYear()) {
                  setCurrentYear(currentYear + 1);
                }
              }}>
                <Feather
                  name="chevron-right"
                  size={24}
                  color={Theme.colors.gray[600]}
                />
              </TouchableOpacity>
            </View>
          )}

        {/* Calorie Chart */}
        <Card>
          <Text style={styles.cardTitle}>Calorie Intake</Text>
          <LineChart
            data={dataset}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              backgroundColor: Theme.colors.white,
              backgroundGradientFrom: Theme.colors.white,
              backgroundGradientTo: Theme.colors.white,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(52, 211, 153, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: "6",
                strokeWidth: "2",
                stroke: Theme.colors.primary,
              },
            }}
            bezier
            style={styles.chart}
          />

          <View style={styles.averagesContainer}>
            <View style={styles.averageItem}>
              <Text style={styles.averageValue}>{data?.avgCalories}</Text>
              <Text style={styles.averageLabel}>Avg. Daily</Text>
            </View>

            <View style={styles.averageItem}>
              <Text style={styles.averageValue}>{data?.maxCalories}</Text>
              <Text style={styles.averageLabel}>Highest</Text>
            </View>

            <View style={styles.averageItem}>
              <Text style={styles.averageValue}>{data?.minCalories}</Text>
              <Text style={styles.averageLabel}>Lowest</Text>
            </View>
          </View>
        </Card>

        {/* Macronutrient Distribution */}
        <Card>
          <Text style={styles.cardTitle}>Macronutrient Distribution</Text>
          <NutrientChart
            protein={data?.totalProtein ?? 0}
            carbs={data?.totalCarbs ?? 0}
            fat={data?.totalFats ?? 0}
          />
        </Card>

        {/* Streak Stats */}
        {/* <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <FontAwesome6
                name="medal"
                size={24}
                color={Theme.colors.accent}
              />
            </View>
            <Text style={styles.statValue}>14</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </Card>

          <Card style={styles.statCard}>
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: Theme.colors.secondaryLight },
              ]}
            >
              <FontAwesome6
                name="fire-flame-curved"
                size={24}
                color={Theme.colors.secondary}
              />
            </View>
            <Text style={styles.statValue}>87%</Text>
            <Text style={styles.statLabel}>Goal Completion</Text>
          </Card>

          <Card style={styles.statCard}>
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: Theme.colors.primaryLight },
              ]}
            >
              <FontAwesome6 name="droplet" size={24} color={Theme.colors.primary} />
            </View>
            <Text style={styles.statValue}>1.8L</Text>
            <Text style={styles.statLabel}>Avg. Water</Text>
          </Card>
        </View> */}

        {/* Goals Progress */}
        {/* <Card>
          <Text style={styles.cardTitle}>Weight Goal Progress</Text>
          <View style={styles.goalContainer}>
            <View style={styles.goalHeader}>
              <Text style={styles.goalText}>Current: {user?.currentWeight} Kg</Text>
              <Text style={styles.goalText}>Target: {user?.goalWeight} Kg</Text>
            </View>
            <ProgressBar
              value={(user?.currentWeight ?? 0) / (user?.goalWeight ?? 1) * 100}
              max={100}
              color={Theme.colors.secondary}
              height={10}
            />
            <Text style={styles.goalDescription}>
              You're on track to reach your goal weight in approximately 2
              months at your current rate.
            </Text>
          </View>
        </Card> */}

        {/* <View style={styles.spacing} /> */}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.xl,
    paddingBottom: Theme.spacing.md,
  },
  headerTitle: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.xxl,
    color: Theme.colors.gray[900],
  },
  periodSelector: {
    flexDirection: "row",
    marginHorizontal: Theme.spacing.md,
    backgroundColor: Theme.colors.gray[100],
    borderRadius: Theme.borderRadius.lg,
    padding: 4,
    marginBottom: Theme.spacing.md,
  },
  periodButton: {
    flex: 1,
    paddingVertical: Theme.spacing.sm,
    alignItems: "center",
    borderRadius: Theme.borderRadius.md,
  },
  activePeriod: {
    backgroundColor: Theme.colors.white,
    ...Theme.shadows.sm,
  },
  periodText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[600],
  },
  activePeriodText: {
    color: Theme.colors.gray[900],
  },
  weekNavigator: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  dateRange: {
    fontFamily: "Inter-SemiBold",
    fontSize: Theme.fontSizes.md,
    color: Theme.colors.gray[800],
  },
  cardTitle: {
    fontFamily: "Poppins-SemiBold",
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[800],
    marginBottom: Theme.spacing.md,
  },
  chart: {
    marginVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.lg,
  },
  averagesContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: Theme.spacing.md,
  },
  averageItem: {
    alignItems: "center",
  },
  averageValue: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.lg,
    color: Theme.colors.gray[900],
  },
  averageLabel: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[600],
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: Theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    margin: Theme.spacing.xs,
    paddingVertical: Theme.spacing.md,
    alignItems: "center",
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Theme.colors.accentLight,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Theme.spacing.sm,
  },
  statValue: {
    fontFamily: "Poppins-Bold",
    fontSize: Theme.fontSizes.xl,
    color: Theme.colors.gray[900],
  },
  statLabel: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.xs,
    color: Theme.colors.gray[600],
  },
  goalContainer: {
    marginBottom: Theme.spacing.sm,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Theme.spacing.sm,
  },
  goalText: {
    fontFamily: "Inter-Medium",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[700],
  },
  goalDescription: {
    fontFamily: "Inter-Regular",
    fontSize: Theme.fontSizes.sm,
    color: Theme.colors.gray[600],
    marginTop: Theme.spacing.sm,
  },
  spacing: {
    height: 100,
  },
});
