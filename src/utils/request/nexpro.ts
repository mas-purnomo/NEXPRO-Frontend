import { RequestHttp } from './base'
import { ResultEnum } from '@/enums/httpEnum'

const config = {
  baseURL: import.meta.env.VITE_API_URL,
  timeout: ResultEnum.TIMEOUT as number,
  withCredentials: true,
}

export default new RequestHttp(config)
