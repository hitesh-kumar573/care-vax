<script lang="ts">
//@ts-nocheck
const baseUrl: string = import.meta.env.VITE_API_BASE_URL;

interface EmployeeData {
    Mob: number;
    EmployeeID: string;
    "Employee Name": string;
    Address: string;
}

interface NurseData {
    Nurse_Mob_Number: number;
    Name: string;
    Pincode: number;
    Address: string;
    Schedule: string;
}

let employeeFile: File | null = null;
let nurseFile: File | null = null;
let companyId: number = 1;
let employeeUploading: boolean = false;
let nurseUploading: boolean = false;
let employeeSuccess: boolean = false;
let nurseSuccess: boolean = false;
let toastMessage: string = '';
let showToast: boolean = false;

// Table visibility
let showEmployeeTable: boolean = false;
let showNurseTable: boolean = false;

// Data storage
let employeeData: EmployeeData[] = [];
let nurseData: NurseData[] = [];

// Load data from localStorage on component mount
import { onMount } from 'svelte';

onMount(() => {
    loadDataFromStorage();
});

function loadDataFromStorage(): void {
    const storedEmployeeData = localStorage.getItem('employeeData');
    const storedNurseData = localStorage.getItem('nurseData');
    
    if (storedEmployeeData) {
        employeeData = JSON.parse(storedEmployeeData);
    }
    
    if (storedNurseData) {
        nurseData = JSON.parse(storedNurseData);
    }
}

function saveEmployeeDataToStorage(data: EmployeeData[]): void {
    localStorage.setItem('employeeData', JSON.stringify(data));
    employeeData = data;
}

function saveNurseDataToStorage(data: NurseData[]): void {
    localStorage.setItem('nurseData', JSON.stringify(data));
    nurseData = data;
}

// Toast function
function showToastMessage(message: string, isSuccess: boolean = true): void {
    toastMessage = message;
    showToast = true;
    setTimeout(() => {
        showToast = false;
    }, 3000);
}

// File type validation function
function validateFileType(file: File): boolean {
    const allowedExtensions = /\.(xlsx|xls)$/i;
    const allowedMimeTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel'
    ];
    
    const isValidExtension = allowedExtensions.test(file.name);
    const isValidMimeType = allowedMimeTypes.includes(file.type);
    
    return isValidExtension && isValidMimeType;
}

async function uploadEmployeeFile(): Promise<void> {
    if (!employeeFile) return alert('Please select an employee file.');

    if (!validateFileType(employeeFile)) {
        showToastMessage('Invalid file type. Please upload only Excel files (.xlsx, .xls)', false);
        employeeFile = null;
        const fileInput = document.getElementById('employee-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        return;
    }

    employeeUploading = true;
    employeeSuccess = false;

    try {
        const formData = new FormData();
        formData.append('uploader_phone', '9090909090');
        formData.append('file', employeeFile);

        const response = await fetch(`${baseUrl}/add_employees`, {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        employeeSuccess = true;
        
        // Save data to localStorage
        if (result.excel_data) {
            saveEmployeeDataToStorage(result.excel_data);
        }
        
        employeeFile = null;
        const fileInput = document.getElementById('employee-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        
        showToastMessage(`Employees uploaded successfully! ${result.message || ''}`, true);
        
        // Auto show table for 3 seconds
        showEmployeeTable = true;
        setTimeout(() => {
            showEmployeeTable = false;
        }, 3000);
        
        setTimeout(() => (employeeSuccess = false), 3000);
    } catch (error: any) {
        showToastMessage('Employee upload failed: ' + error.message, false);
    } finally {
        employeeUploading = false;
    }
}

async function uploadNurseFile(): Promise<void> {
    if (!nurseFile) return alert('Please select a nurse file.');

    if (!validateFileType(nurseFile)) {
        showToastMessage('Invalid file type. Please upload only Excel files (.xlsx, .xls)', false);
        nurseFile = null;
        const fileInput = document.getElementById('nurse-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        return;
    }

    nurseUploading = true;
    nurseSuccess = false;

    try {
        const formData = new FormData();
        formData.append('file', nurseFile);

        const response = await fetch(`${baseUrl}/add_nurses`, {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        nurseSuccess = true;
        
        // Save data to localStorage
        if (result.excel_data) {
            saveNurseDataToStorage(result.excel_data);
        }
        
        nurseFile = null;
        const fileInput = document.getElementById('nurse-file') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        
        showToastMessage(`Nurses uploaded successfully! ${result.message || ''}`, true);
        
        // Auto show table for 3 seconds
        showNurseTable = true;
        setTimeout(() => {
            showNurseTable = false;
        }, 3000);
        
        setTimeout(() => (nurseSuccess = false), 3000);
    } catch (error: any) {
        showToastMessage('Nurse upload failed: ' + error.message, false);
    } finally {
        nurseUploading = false;
    }
}

function handleEmployeeFileChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0] || null;
    
    if (file) {
        if (!validateFileType(file)) {
            showToastMessage('Invalid file type. Please select only Excel files (.xlsx, .xls)', false);
            target.value = '';
            employeeFile = null;
            employeeSuccess = false;
            return;
        }
        employeeFile = file;
    } else {
        employeeFile = null;
    }
    
    employeeSuccess = false;
}

function handleNurseFileChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0] || null;
    
    if (file) {
        if (!validateFileType(file)) {
            showToastMessage('Invalid file type. Please select only Excel files (.xlsx, .xls)', false);
            target.value = '';
            nurseFile = null;
            nurseSuccess = false;
            return;
        }
        nurseFile = file;
    } else {
        nurseFile = null;
    }
    
    nurseSuccess = false;
}

function toggleEmployeeTable(): void {
    showEmployeeTable = !showEmployeeTable;
    if (showEmployeeTable) {
        showNurseTable = false;
    }
}

function toggleNurseTable(): void {
    showNurseTable = !showNurseTable;
    if (showNurseTable) {
        showEmployeeTable = false;
    }
}
</script>

<div class="min-h-[100dvh] dark:bg-gray-900 bg-gray-100 text-gray-700 dark:text-white">
    <!-- Toast Notification -->
    {#if showToast}
        <div class="fixed top-4 right-4 z-50 transform transition-all duration-300 ease-in-out {showToast ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}">
            <div class="flex items-center p-4 mb-4 text-sm rounded-lg shadow-lg {toastMessage.includes('Invalid') || toastMessage.includes('failed') ? 'text-red-800 bg-red-50 border border-red-300' : 'text-green-800 bg-green-50 border border-green-300'}" role="alert">
                {#if !toastMessage.includes('Invalid') && !toastMessage.includes('failed')}
                    <svg class="flex-shrink-0 inline w-4 h-4 mr-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
                    </svg>
                {:else}
                    <svg class="flex-shrink-0 inline w-4 h-4 mr-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
                    </svg>
                {/if}
                <span class="sr-only">{toastMessage.includes('Invalid') || toastMessage.includes('failed') ? 'Error' : 'Success'}</span>
                <div class="font-medium">{toastMessage}</div>
                <button type="button" class="ml-auto -mx-1.5 -my-1.5 rounded-lg focus:ring-2 focus:ring-gray-300 p-1.5 hover:bg-gray-100 inline-flex items-center justify-center h-8 w-8 {toastMessage.includes('Invalid') || toastMessage.includes('failed') ? 'text-red-500 hover:bg-red-200' : 'text-green-500 hover:bg-green-200'}" on:click={() => showToast = false} aria-label="Close">
                    <span class="sr-only">Close</span>
                    <svg class="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                    </svg>
                </button>
            </div>
        </div>
    {/if}

    <!-- Header -->
    <div class="relative overflow-hidden">
        <div class="absolute inset-0 dark:bg-gray-900 bg-gray-100"></div>
        <div class="relative px-8 py-3 text-center">
            <p class="mx-auto pt-20 max-w-2xl text-xl text-gray-700 dark:text-gray-300">
                Upload your Excel files to manage employees and nurses efficiently
            </p>
        </div>
    </div>

    <!-- Main Content -->
    <div class="px-8">
        <div class="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
            <!-- Employee Upload Card -->
            <div class="group relative mt-5">
                <div class="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 opacity-30 blur transition duration-1000 group-hover:opacity-100 group-hover:duration-200"></div>
                <div class="relative rounded-2xl border border-slate-700/50 bg-slate-800/90 p-8 backdrop-blur-sm">
                    <div class="mb-6 flex items-center justify-between">
                        <div class="flex items-center">
                            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/20">
                                <svg class="h-6 w-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                                </svg>
                            </div>
                            <h2 class="text-2xl font-bold text-white text-center">Vaccination Excel Sheet</h2>
                        </div>
                        
                        <!-- Table Toggle Button -->
                        <button
                            on:click={toggleEmployeeTable}
                            class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400 transition-colors hover:bg-blue-500/30 disabled:opacity-50"
                            disabled={employeeData.length === 0}
                            title="View Employee Table"
                        >
                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                            </svg>
                        </button>
                    </div>

                    <!-- File Input Area -->
                    <div class="relative mb-6">
                        <input
                            type="file"
                            accept=".xlsx,.xls"
                            on:change={handleEmployeeFileChange}
                            class="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                            id="employee-file"
                        />
                        <div class="rounded-xl border-2 border-dashed border-blue-400/30 bg-blue-500/5 p-6 text-center transition-colors duration-300 hover:border-blue-400/60">
                            <svg class="mx-auto mb-4 h-12 w-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <p class="font-medium text-gray-300">
                                {employeeFile ? employeeFile.name : 'Click to select employee Excel file'}
                            </p>
                            <p class="mt-2 text-sm text-gray-500">Supported formats: .xlsx, .xls only</p>
                        </div>
                    </div>

                    <!-- Upload Button -->
                    <button
                        on:click={uploadEmployeeFile}
                        disabled={employeeUploading || !employeeFile}
                        class="relative w-full transform overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-4 font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:from-blue-700 hover:to-cyan-700 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700 disabled:hover:scale-100"
                    >
                        {#if employeeUploading}
                            <div class="flex items-center justify-center">
                                <svg class="mr-3 -ml-1 h-5 w-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Uploading...
                            </div>
                        {:else if employeeSuccess}
                            <div class="flex items-center justify-center">
                                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                Upload Successful!
                            </div>
                        {:else}
                            <div class="flex items-center justify-center">
                                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                                </svg>
                                Upload Vaccinations
                            </div>
                        {/if}
                    </button>
                </div>
            </div>

            <!-- Nurse Upload Card -->
            <div class="group relative mt-5">
                <div class="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-600 opacity-30 blur transition duration-1000 group-hover:opacity-100 group-hover:duration-200"></div>
                <div class="relative rounded-2xl border border-slate-700/50 bg-slate-800/90 p-8 backdrop-blur-sm">
                    <div class="mb-6 flex items-center justify-between">
                        <div class="flex items-center">
                            <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/20">
                                <svg class="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                                </svg>
                            </div>
                            <h2 class="text-2xl font-bold text-white text-center">Nurse Excel Sheet</h2>
                        </div>
                        
                        <!-- Table Toggle Button -->
                        <button
                            on:click={toggleNurseTable}
                            class="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20 text-green-400 transition-colors hover:bg-green-500/30 disabled:opacity-50"
                            disabled={nurseData.length === 0}
                            title="View Nurse Table"
                        >
                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                            </svg>
                        </button>
                    </div>

                    <!-- File Input Area -->
                    <div class="relative mb-6">
                        <input
                            type="file"
                            accept=".xlsx,.xls"
                            on:change={handleNurseFileChange}
                            class="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                            id="nurse-file"
                        />
                        <div class="rounded-xl border-2 border-dashed border-green-400/30 bg-green-500/5 p-6 text-center transition-colors duration-300 hover:border-green-400/60">
                            <svg class="mx-auto mb-4 h-12 w-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <p class="font-medium text-gray-300">
                                {nurseFile ? nurseFile.name : 'Click to select nurse Excel file'}
                            </p>
                            <p class="mt-2 text-sm text-gray-500">Supported formats: .xlsx, .xls only</p>
                        </div>
                    </div>

                    <!-- Upload Button -->
                    <button
                        on:click={uploadNurseFile}
                        disabled={nurseUploading || !nurseFile}
                        class="relative w-full transform overflow-hidden rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 font-semibold text-white transition-all duration-300 hover:scale-[1.02] hover:from-green-700 hover:to-emerald-700 disabled:cursor-not-allowed disabled:from-gray-600 disabled:to-gray-700 disabled:hover:scale-100"
                    >
                        {#if nurseUploading}
                            <div class="flex items-center justify-center">
                                <svg class="mr-3 -ml-1 h-5 w-5 animate-spin text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Uploading...
                            </div>
                        {:else if nurseSuccess}
                            <div class="flex items-center justify-center">
                                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                Upload Successful!
                            </div>
                        {:else}
                            <div class="flex items-center justify-center">
                                <svg class="mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                                </svg>
                                Upload Nurses
                            </div>
                        {/if}
                    </button>
                </div>
            </div>
        </div>

        <!-- Employee Table -->
        {#if showEmployeeTable && employeeData.length > 0}
            <div class="mx-auto mt-8 max-w-6xl transition-all duration-500 ease-in-out">
                <div class="rounded-2xl border border-slate-700/50 bg-slate-800/90 p-6 backdrop-blur-sm">
                    <div class="mb-4 flex items-center justify-between">
                        <h3 class="text-xl font-bold text-white">Employee Data</h3>
                        <button
                            on:click={() => showEmployeeTable = false}
                            class="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-500/20 text-gray-400 transition-colors hover:bg-gray-500/30"
                        >
                            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full table-auto">
                            <thead>
                                <tr class="border-b border-slate-600 text-left">
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Mobile</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Employee ID</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Name</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Address</th>
                                </tr>
                            </thead>
                            <tbody>
                                {#each employeeData as employee, index}
                                    <tr class="border-b border-slate-700/50 hover:bg-slate-700/30">
                                        <td class="px-4 py-3 text-sm text-white">{employee["Mob."]}</td>
                                        <td class="px-4 py-3 text-sm text-white">{employee.EmployeeID}</td>
                                        <td class="px-4 py-3 text-sm text-white">{employee["Employee Name"]}</td>
                                        <td class="px-4 py-3 text-sm text-white">{employee.Address}</td>
                                    </tr>
                                {/each}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        {/if}

        <!-- Nurse Table -->
        {#if showNurseTable && nurseData.length > 0}
            <div class="mx-auto mt-8 max-w-6xl transition-all duration-500 ease-in-out">
                <div class="rounded-2xl border border-slate-700/50 bg-slate-800/90 p-6 backdrop-blur-sm">
                    <div class="mb-4 flex items-center justify-between">
                        <h3 class="text-xl font-bold text-white">Nurse Data</h3>
                        <button
                            on:click={() => showNurseTable = false}
                            class="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-500/20 text-gray-400 transition-colors hover:bg-gray-500/30"
                        >
                            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                            </svg>
                        </button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full table-auto">
                            <thead>
                                <tr class="border-b border-slate-600 text-left">
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Mobile Number</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Name</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Pincode</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Address</th>
                                    <th class="px-4 py-3 text-sm font-medium text-gray-300">Schedule</th>
                                </tr>
                            </thead>
                            <tbody>
                                {#each nurseData as nurse, index}
                                    <tr class="border-b border-slate-700/50 hover:bg-slate-700/30">
                                        <td class="px-4 py-3 text-sm text-white">{nurse.Nurse_Mob_Number}</td>
                                        <td class="px-4 py-3 text-sm text-white">{nurse.Name}</td>
                                        <td class="px-4 py-3 text-sm text-white">{nurse.Pincode}</td>
                                        <td class="px-4 py-3 text-sm text-white">{nurse.Address}</td>
                                        <td class="px-4 py-3 text-sm text-white">{nurse.Schedule}</td>
                                    </tr>
                                {/each}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        {/if}
    </div>
</div>
