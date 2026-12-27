import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabParamList = {
  Home: undefined;
  Reports: undefined;
  AddTransaction: undefined;
  Categories: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type AppStackParamList = {
  Tabs: NavigatorScreenParams<AppTabParamList> | undefined;
  TransactionDetail: { transactionId: string };
  EditTransaction: { transactionId: string };
  Login: undefined;
  Register: undefined;
  GuestMigrationReview: { migrationId?: string } | undefined;
};

export type RootStackParamList = {
  App: undefined;
};
