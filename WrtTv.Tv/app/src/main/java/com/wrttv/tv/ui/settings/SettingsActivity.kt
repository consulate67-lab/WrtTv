package com.wrttv.tv.ui.settings

import android.app.Activity
import android.os.Bundle
import android.view.KeyEvent
import android.view.View
import android.widget.ArrayAdapter
import android.widget.Button
import android.widget.EditText
import android.widget.Spinner
import android.widget.TextView
import android.widget.Toast
import com.wrttv.tv.R
import com.wrttv.tv.data.api.ApiClient
import com.wrttv.tv.data.model.Company
import com.wrttv.tv.data.repository.WrtTvRepository
import com.wrttv.tv.util.PreferencesManager
import kotlinx.coroutines.*

class SettingsActivity : Activity() {

    private lateinit var repository: WrtTvRepository
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())

    private lateinit var serverUrlInput: EditText
    private lateinit var companySpinner: Spinner
    private lateinit var refreshIntervalSpinner: Spinner
    private lateinit var saveButton: Button
    private lateinit var testButton: Button
    private lateinit var statusText: TextView

    private var companies: List<Company> = emptyList()
    private var selectedCompanyId: Int = -1

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)

        repository = WrtTvRepository()
        PreferencesManager.init(this)

        initViews()
        loadCurrentSettings()
    }

    private fun initViews() {
        serverUrlInput = findViewById(R.id.serverUrlInput)
        companySpinner = findViewById(R.id.companySpinner)
        refreshIntervalSpinner = findViewById(R.id.refreshIntervalSpinner)
        saveButton = findViewById(R.id.saveButton)
        testButton = findViewById(R.id.testButton)
        statusText = findViewById(R.id.statusText)

        // Refresh interval options
        val intervals = arrayOf("30 saniye", "1 dakika", "2 dakika", "5 dakika", "10 dakika")
        val intervalValues = arrayOf(30, 60, 120, 300, 600)
        val intervalAdapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, intervals)
        refreshIntervalSpinner.adapter = intervalAdapter

        saveButton.setOnClickListener { saveSettings() }
        testButton.setOnClickListener { testConnection() }
    }

    private fun loadCurrentSettings() {
        serverUrlInput.setText(PreferencesManager.serverUrl)
        selectedCompanyId = PreferencesManager.companyId

        val interval = PreferencesManager.refreshInterval
        val intervals = arrayOf(30, 60, 120, 300, 600)
        val index = intervals.indexOf(interval).takeIf { it >= 0 } ?: 1
        refreshIntervalSpinner.setSelection(index)

        loadCompanies()
    }

    private fun loadCompanies() {
        ApiClient.setBaseUrl(serverUrlInput.text.toString())

        scope.launch {
            try {
                val result = repository.getCompanies()
                result.onSuccess { list ->
                    companies = list
                    PreferencesManager.saveCompanies(list)
                    setupCompanySpinner(list)
                }.onFailure {
                    // Try cached companies
                    val cached = PreferencesManager.getCompanies()
                    if (cached.isNotEmpty()) {
                        companies = cached
                        setupCompanySpinner(cached)
                        statusText.text = "Önbellekten yüklendi"
                    } else {
                        statusText.text = "Şirketler yüklenemedi"
                    }
                }
            } catch (e: Exception) {
                statusText.text = "Bağlantı hatası: ${e.message}"
            }
        }
    }

    private fun setupCompanySpinner(companies: List<Company>) {
        val names = companies.map { it.name }
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_dropdown_item, names)
        companySpinner.adapter = adapter

        // Select current company if set
        if (selectedCompanyId > 0) {
            val index = companies.indexOfFirst { it.id == selectedCompanyId }
            if (index >= 0) {
                companySpinner.setSelection(index)
            }
        }
    }

    private fun testConnection() {
        val url = serverUrlInput.text.toString()
        ApiClient.setBaseUrl(url)

        statusText.text = "Bağlantı test ediliyor..."
        testButton.isEnabled = false

        scope.launch {
            try {
                val result = repository.getCompanies()
                result.onSuccess {
                    statusText.text = "Bağlantı başarılı!"
                    Toast.makeText(this@SettingsActivity, "Bağlantı başarılı", Toast.LENGTH_SHORT).show()
                }.onFailure { e ->
                    statusText.text = "Bağlantı hatası: ${e.message}"
                    Toast.makeText(this@SettingsActivity, "Bağlantı başarısız", Toast.LENGTH_SHORT).show()
                }
            } catch (e: Exception) {
                statusText.text = "Hata: ${e.message}"
            }
            testButton.isEnabled = true
        }
    }

    private fun saveSettings() {
        val url = serverUrlInput.text.toString()
        if (url.isBlank()) {
            statusText.text = "Sunucu adresi gerekli"
            return
        }

        PreferencesManager.serverUrl = url
        ApiClient.setBaseUrl(url)

        // Save selected company
        val selectedIndex = companySpinner.selectedItemPosition
        if (selectedIndex >= 0 && selectedIndex < companies.size) {
            selectedCompanyId = companies[selectedIndex].id
            PreferencesManager.companyId = selectedCompanyId
            PreferencesManager.saveCompany(companies[selectedIndex])
        }

        // Save refresh interval
        val intervals = arrayOf(30, 60, 120, 300, 600)
        val selectedInterval = intervals[refreshIntervalSpinner.selectedItemPosition]
        PreferencesManager.refreshInterval = selectedInterval

        statusText.text = "Ayarlar kaydedildi"
        Toast.makeText(this, "Ayarlar kaydedildi", Toast.LENGTH_SHORT).show()

        finish()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        when (keyCode) {
            KeyEvent.KEYCODE_BACK -> {
                finish()
                return true
            }
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
    }
}
