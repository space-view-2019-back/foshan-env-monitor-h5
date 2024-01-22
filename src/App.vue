<template>
	<div>
		<n-message-provider>
			<message-api />
		</n-message-provider>

		<n-dialog-provider>
			<DialogApi />
		</n-dialog-provider>

		<n-config-provider :locale="zhCN" :date-locale="dateZhCN">
			<router-view />
		</n-config-provider>

		<!-- <WebSoken /> -->
	</div>
</template>

<script lang="ts">
import { onBeforeMount, watch } from 'vue'
import MessageApi from '@/components/MessageApi.vue'
import DialogApi from '@/components/DialogApi.vue'
import { NConfigProvider, NMessageProvider, zhCN, dateZhCN, NDialogProvider } from 'naive-ui'
import WebSoken from '@/components/WebSoken.vue'
// 自动提醒用户刷新
import { Updater } from '@/utils/update'

export default {
	name: 'App',
	components: {
		NConfigProvider,
		MessageApi,
		NMessageProvider,
		WebSoken,
		NDialogProvider,
		DialogApi,
	},
	setup() {
		// 提醒用户刷新1
		const updater = new Updater({
			timer: 1000 * 10,
		})
		updater.on('no-update', () => {
			console.log('no-update')
		})
		// 更新通知
		updater.on('update', () => {
			window.$message.info('检测到新版本，请刷新页面', {
				closable: true,
				duration: 5000,
			})
		})
		return {
			zhCN,
			dateZhCN,
		}
	},
}
</script>

<style></style>
