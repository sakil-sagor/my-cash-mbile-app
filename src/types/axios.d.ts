import 'axios';

declare module 'axios' {
  export interface AxiosRequestConfig {
    _skipAuth?: boolean;
    _retry?: boolean;
    _dualAuth?: boolean;
  }

  export interface InternalAxiosRequestConfig {
    _skipAuth?: boolean;
    _retry?: boolean;
    _dualAuth?: boolean;
  }
}
