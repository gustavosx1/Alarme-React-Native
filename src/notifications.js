import * as Notification from 'expo-notifications'
import * as Device from 'expo-device'
import { Alert } from 'react-native'

Notification.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldShowAlert: true,
    shouldSetBadge: false,
  })
})

export async function pedirPermissao() {
  if (!Device.isDevice) {
    alert("Notificação só funciona em dispositivos móveis de verdade")
    return false
  }
  const { status: existeStatus } = Notification.getPermissionsAsync()
  let statusFinal = existeStatus

  if (existeStatus !== "granted") {
    const { status } = await Notification.requestPermissionsAsync()
    let statusFinal = status
  }

  if (statusFinal !== "granted") {
    Alert.alert("Permissão pra enviar notificações negada")
    return false
  }
  return true
}


export async function agendarNotificacao(desc, titulo, dataHora) {
  await Notification.scheduleNotificationAsync({
    content: {
      title: desc,
      body: titulo,
      sound: true,
    },
    trigger: dataHora
  })
}

