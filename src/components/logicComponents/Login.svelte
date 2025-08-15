<script>
	//@ts-nocheck
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import {
		failedNotificationMessage,
		failedNotificationVisible,
		user
	} from '$lib/stores/ChatStores';
	import FailedNotification from '../FailedNotification.svelte';

	const baseUrl = import.meta.env.VITE_API_BASE_URL;
	const frontendUrl = import.meta.env.VITE_API_FRONTEND_URL;

	onMount(() => {
		const savedPhone = localStorage.getItem('temp_phone');
		if (savedPhone) {
			phone = savedPhone;
		}
	});

	let step = 1;
	let phone = '';
	let otp = '';
	let message = '';
	let showOtp = false;

	let isSendingOtp = false;
	let isVerifyingOtp = false;

	function logout() {
		let userId = localStorage.getItem('user_id');
		console.log('Logging out user with ID:', userId);

		if (userId) {
			localStorage.removeItem('user_id');
		}

		user.set({ id: null, name: null, email: null, token: null });
		goto('/login');
	}

	async function sendOtp() {
		isSendingOtp = true;
		console.log('phone:', phone);

		// Step 1: Sanitize phone
		const sanitizedPhone = phone.replace(/\D/g, '');

		// Step 2: Validate phone
		if (sanitizedPhone.length !== 10) {
			message = 'Please enter a valid 10-digit phone number.';
			failedNotificationMessage.set(message);
			failedNotificationVisible.set(true);
			setTimeout(() => failedNotificationVisible.set(false), 4000);
			isSendingOtp = false;
			return;
		}

		const fullPhone = `+91${sanitizedPhone}`;
		console.log('Sending OTP to:', fullPhone);

		localStorage.setItem('temp_phone', sanitizedPhone);

		// Step 5: Send OTP
		try {
			// const otpRes = await fetch(`${frontendUrl}/api/send-otp`, {
			const otpRes = await fetch('/api/send-otp', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ phone: fullPhone })
			});

			const otpData = await otpRes.json();
			console.log('otpData:', otpData);

			if (otpData.status === 'pending') {
				step = 2;
				message = 'OTP sent successfully!';
			} else {
				message = otpData.error || 'Failed to send OTP';
				failedNotificationMessage.set(message);
				failedNotificationVisible.set(true);
				setTimeout(() => failedNotificationVisible.set(false), 4000);
				isSendingOtp = false;
			}
		} catch (err) {
			console.error('OTP sending failed:', err);
			message = 'Something went wrong while sending OTP.';
			isSendingOtp = false;
		}
		isSendingOtp = false;
	}

	async function verifyOtp() {
		isVerifyingOtp = true;
		// Sanitize and prepend +91
		const sanitizedPhone = phone.replace(/\D/g, '');
		const fullPhone = `+91${sanitizedPhone}`;
		console.log('Verifying OTP for:', fullPhone);

		try {
			const res = await fetch('/api/verify-otp', {
				// const res = await fetch(`${frontendUrl}/api/verify-otp`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ phone: fullPhone, code: otp })
			});

			const data = await res.json();

			console.log("data coming:-", data);

			if (data.success) {
				message = 'Phone number verified successfully!';

				// if (loginData) {
				let userId = fullPhone;
				console.log('user id:', userId);

				if (res.ok && userId) {
					localStorage.setItem('user_id', userId);
					message = 'Login successful!';
					localStorage.removeItem('temp_phone');

					// Auto logout after 24 hours
					setTimeout(
						() => {
							logout();
							console.log(`Auto-logged out after 1 day i.e.:- ${24 * 60 * 60 * 1000}`);
						},
						24 * 60 * 60 * 1000
					);

					goto('/home');
				} else {
					console.error('Login failed: Incomplete user data received.');
					message = loginData.error || 'Login failed after verification.';
					isVerifyingOtp = false;
				}
			}
		} catch (err) {
			console.error('OTP verification or login error:', err);
			message = 'Something went wrong. Please try again.';
			isVerifyingOtp = false;
		}

		// Show error toast if needed
		if (message && message.toLowerCase().includes('fail')) {
			failedNotificationMessage.set(message);
			failedNotificationVisible.set(true);
			setTimeout(() => {
				failedNotificationVisible.set(false);
			}, 4000);
		}
		isVerifyingOtp = false;
	}

	function toggleOtpVisibility() {
		showOtp = !showOtp;
	}

	function goBackHome() {
		goto('/home'); // change '/' to your desired route if needed
	}
</script>

<FailedNotification message={$failedNotificationMessage} visible={$failedNotificationVisible} />

<div
	class="relative flex min-h-[100dvh] flex-col overflow-hidden bg-gradient-to-br from-blue-100 via-white to-teal-100 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800"
>
	<div class="z-40 mx-auto w-full bg-white/30 px-6 py-2 backdrop-blur-md dark:bg-black/40">
		<img src="/icons/Carer_Logo.png" alt="Carer Logo" class="h-12 w-auto rounded-md" />
	</div>

	<div
		class="z-40 mx-auto w-full rounded-b-xl bg-white/30 px-6 py-3 text-center shadow-md backdrop-blur-md dark:bg-black/10"
	>
		<h1
			class="animate-gradient-x bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 bg-clip-text text-4xl font-semibold tracking-wide text-transparent sm:text-5xl"
		>
			<i class="fas fa-user-md text-4xl"></i>Vaccination Excel Upload
		</h1>
	</div>

	<!-- Animated Background Blobs -->
	<div
		class="pointer-events-none absolute -top-24 -left-24 h-[500px] w-[500px] animate-pulse rounded-full bg-blue-300 opacity-30 blur-3xl dark:bg-blue-800"
	></div>
	<div
		class="pointer-events-none absolute top-[60%] left-[60%] h-[400px] w-[400px] animate-pulse rounded-full bg-teal-300 opacity-20 blur-2xl dark:bg-teal-700"
	></div>

	<div class="flex flex-1 items-center justify-center bg-gray-100 p-4 dark:bg-gray-900">
		<div
			class="relative z-40 mb-12 w-full max-w-sm rounded-xl bg-white/60 p-6 shadow-lg backdrop-blur-xl dark:bg-gray-800/60"
		>
			{#if step === 2}
				<!-- Back Arrow Button (Top Left Corner) -->
				<button
					type="button"
					aria-label="Go back"
					on:click={() => (step = 1)}
					class="absolute top-4 left-4 cursor-pointer text-gray-600 hover:text-black dark:text-gray-300 dark:hover:text-white"
				>
					<i class="fas fa-arrow-left text-lg"></i>
				</button>
			{/if}

			<h2 class="mb-6 text-center text-2xl font-semibold dark:text-white">
				{step === 1 ? 'Login in with Phone' : 'Enter OTP'}
			</h2>

			{#if step === 1}
				<!-- Step 1: Send OTP -->
				<form on:submit|preventDefault={sendOtp}>
					<input
						type="tel"
						bind:value={phone}
						autocomplete="off"
						maxlength="10"
						placeholder="Enter 10-digit phone number"
						class="mb-4 w-full rounded-lg border p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
					/>

					<button
						type="submit"
						class="flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-blue-600 p-3 text-white transition hover:bg-blue-700"
						disabled={isSendingOtp}
					>
						<!-- Send OTP -->
						{#if isSendingOtp}
							<div class="flex items-center justify-center gap-2">
								<span>Sending</span>
								<div class="typing-dots">
									<div class="dot"></div>
									<div class="dot"></div>
									<div class="dot"></div>
								</div>
							</div>
						{:else}
							Send OTP
						{/if}
					</button>
				</form>
			{:else}
				<!-- Step 2: Verify OTP -->
				<form on:submit|preventDefault={verifyOtp}>
					<div class="relative">
						<input
							type={showOtp ? 'text' : 'password'}
							bind:value={otp}
							autocomplete="off"
							placeholder="Enter 4-digit OTP"
							class="mb-4 w-full rounded-lg border p-3 pr-12 focus:ring-2 focus:ring-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
						/>

						<!-- Eye icon -->
						<button
							type="button"
							aria-label="toggle button"
							on:click={toggleOtpVisibility}
							class="absolute top-2.5 right-3 cursor-pointer text-gray-500 dark:text-gray-300"
						>
							<i class={`fas ${showOtp ? 'fa-eye-slash' : 'fa-eye'}`}></i>
						</button>
					</div>

					<button
						type="submit"
						class="flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-green-600 p-3 text-white transition hover:bg-green-700"
						disabled={isVerifyingOtp}
					>
						{#if isVerifyingOtp}
							<div class="flex items-center justify-center gap-2">
								<span>Verifying</span>
								<div class="typing-dots">
									<div class="dot"></div>
									<div class="dot"></div>
									<div class="dot"></div>
								</div>
							</div>
						{:else}
							Verify OTP
						{/if}
					</button>
				</form>
			{/if}
		</div>
	</div>
</div>

<style>
	.typing-dots {
		display: flex;
		align-items: center;
		justify-content: start;
		gap: 4px;
	}

	.typing-dots .dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		animation: blink 1.4s infinite both;
	}

	@media (prefers-color-scheme: light) {
		.typing-dots .dot {
			background-color: #333;
		}
	}
	@media (prefers-color-scheme: dark) {
		.typing-dots .dot {
			background-color: white;
		}
	}

	.typing-dots .dot:nth-child(1) {
		animation-delay: 0s;
	}
	.typing-dots .dot:nth-child(2) {
		animation-delay: 0.2s;
	}
	.typing-dots .dot:nth-child(3) {
		animation-delay: 0.4s;
	}

	@keyframes blink {
		0% {
			opacity: 0.2;
			transform: scale(1);
		}
		50% {
			opacity: 1;
			transform: scale(1.3);
		}
		100% {
			opacity: 0.2;
			transform: scale(1);
		}
	}

	.loader {
		border: 3px solid #f3f3f3;
		border-top: 3px solid #3498db;
		border-radius: 50%;
		width: 16px;
		height: 16px;
		animation: spin 1s linear infinite;
		display: inline-block;
	}
	@keyframes spin {
		0% {
			transform: rotate(0deg);
		}
		100% {
			transform: rotate(360deg);
		}
	}

	@keyframes float1 {
		0% {
			transform: translateY(0px) rotate(0deg);
		}
		50% {
			transform: translateY(-20px) rotate(5deg);
		}
		100% {
			transform: translateY(0px) rotate(0deg);
		}
	}
	@keyframes float2 {
		0% {
			transform: translateY(0px) rotate(0deg);
		}
		50% {
			transform: translateY(15px) rotate(-5deg);
		}
		100% {
			transform: translateY(0px) rotate(0deg);
		}
	}
	@keyframes float3 {
		0% {
			transform: translateY(0px) scale(1);
		}
		50% {
			transform: translateY(-10px) scale(1.05);
		}
		100% {
			transform: translateY(0px) scale(1);
		}
	}

	.animate-float1 {
		animation: float1 6s ease-in-out infinite;
	}
	.animate-float2 {
		animation: float2 8s ease-in-out infinite;
	}
	.animate-float3 {
		animation: float3 5s ease-in-out infinite;
	}

	@keyframes gradient-x {
		0% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%;
		}
		100% {
			background-position: 0% 50%;
		}
	}

	.animate-gradient-x {
		background-size: 300% 300%;
		animation: gradient-x 4s ease-in-out infinite;
	}
</style>
