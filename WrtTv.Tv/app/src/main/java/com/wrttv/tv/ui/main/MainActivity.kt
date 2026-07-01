package com.wrttv.tv.ui.main

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import android.view.View
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.wrttv.tv.R
import com.wrttv.tv.data.model.*
import com.wrttv.tv.data.repository.WrtTvRepository
import com.wrttv.tv.ui.adapter.JobOrderAdapter
import com.wrttv.tv.ui.adapter.MainMenuAdapter
import com.wrttv.tv.ui.settings.SettingsActivity
import com.wrttv.tv.util.PreferencesManager
import com.wrttv.tv.data.api.ApiClient
import kotlinx.coroutines.*

class MainActivity : Activity() {

    private lateinit var repository: WrtTvRepository
    private val scope = CoroutineScope(Dispatchers.Main + SupervisorJob())

    private var company: Company? = null
    private var processes: List<Process> = emptyList()
    private var machines: List<Machine> = emptyList()
    private var personnel: List<Personnel> = emptyList()

    private lateinit var mainMenuGrid: RecyclerView
    private lateinit var detailsContainer: FrameLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var statusText: TextView

    private val handler = Handler(Looper.getMainLooper())
    private var refreshRunnable: Runnable? = null

    private var selectedMenuIndex = 0
    private var currentViewMode = ViewMode.MENU

    enum class ViewMode {
        MENU, PROCESSES, MACHINES, PERSONNEL, DETAILS
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        PreferencesManager.init(this)
        repository = WrtTvRepository()

        initViews()
        setupMenu()
        startDataRefresh()
    }

    private fun initViews() {
        mainMenuGrid = findViewById(R.id.mainMenuGrid)
        detailsContainer = findViewById(R.id.detailsContainer)
        progressBar = findViewById(R.id.progressBar)
        statusText = findViewById(R.id.statusText)
    }

    private fun setupMenu() {
        ApiClient.setBaseUrl(PreferencesManager.serverUrl)

        val menuItems = listOf(
            MenuItem(getString(R.string.title_processes), "processes"),
            MenuItem(getString(R.string.title_machines), "machines"),
            MenuItem(getString(R.string.title_personnel), "personnel"),
            MenuItem(getString(R.string.title_settings), "settings")
        )

        mainMenuGrid.layoutManager = GridLayoutManager(this, menuItems.size)

        val adapter = MainMenuAdapter(menuItems) { item, position ->
            selectedMenuIndex = position
            when (item.action) {
                "settings" -> openSettings()
                else -> loadData(item.action)
            }
        }

        mainMenuGrid.adapter = adapter
    }

    private fun loadData(action: String) {
        showLoading(true)

        scope.launch {
            try {
                when (action) {
                    "processes" -> {
                        val result = repository.getProcesses(PreferencesManager.companyId.takeIf { it > 0 })
                        result.onSuccess { list ->
                            processes = list
                            showItems(processes.map { it.toDisplayItem() })
                        }.onFailure {
                            showError()
                        }
                    }
                    "machines" -> {
                        val result = repository.getMachines(PreferencesManager.companyId.takeIf { it > 0 })
                        result.onSuccess { list ->
                            machines = list
                            showItems(machines.map { it.toDisplayItem() })
                        }.onFailure {
                            showError()
                        }
                    }
                    "personnel" -> {
                        val result = repository.getPersonnel(PreferencesManager.companyId.takeIf { it > 0 })
                        result.onSuccess { list ->
                            personnel = list
                            showItems(personnel.map { it.toDisplayItem() })
                        }.onFailure {
                            showError()
                        }
                    }
                }
            } catch (e: Exception) {
                showError()
            }
            showLoading(false)
        }
    }

    private fun showItems(items: List<DisplayItem>) {
        mainMenuGrid.layoutManager = GridLayoutManager(this, 3)

        val adapter = JobOrderAdapter(items) { item ->
            showDetails(item)
        }

        mainMenuGrid.adapter = adapter
        currentViewMode = ViewMode.DETAILS
    }

    private fun showDetails(item: DisplayItem) {
        statusText.text = "${item.title} detayları"
        currentViewMode = ViewMode.DETAILS
    }

    private fun showLoading(show: Boolean) {
        progressBar.visibility = if (show) View.VISIBLE else View.GONE
    }

    private fun showError() {
        statusText.text = getString(R.string.error_loading)
    }

    private fun openSettings() {
        startActivity(Intent(this, SettingsActivity::class.java))
    }

    private fun startDataRefresh() {
        val interval = PreferencesManager.refreshInterval * 1000L
        refreshRunnable = object : Runnable {
            override fun run() {
                when (currentViewMode) {
                    ViewMode.PROCESSES -> loadData("processes")
                    ViewMode.MACHINES -> loadData("machines")
                    ViewMode.PERSONNEL -> loadData("personnel")
                    else -> {}
                }
                handler.postDelayed(this, interval)
            }
        }
        handler.postDelayed(refreshRunnable!!, interval)
    }

    private fun stopDataRefresh() {
        refreshRunnable?.let { handler.removeCallbacks(it) }
    }

    override fun onResume() {
        super.onResume()
        ApiClient.setBaseUrl(PreferencesManager.serverUrl)
    }

    override fun onPause() {
        super.onPause()
        stopDataRefresh()
    }

    override fun onDestroy() {
        super.onDestroy()
        scope.cancel()
        stopDataRefresh()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        when (keyCode) {
            KeyEvent.KEYCODE_BACK -> {
                when (currentViewMode) {
                    ViewMode.DETAILS, ViewMode.PROCESSES, ViewMode.MACHINES, ViewMode.PERSONNEL -> {
                        setupMenu()
                        currentViewMode = ViewMode.MENU
                        statusText.text = ""
                        return true
                    }
                    else -> {}
                }
            }
        }
        return super.onKeyDown(keyCode, event)
    }

    data class MenuItem(val title: String, val action: String)
    data class DisplayItem(
        val id: Int,
        val title: String,
        val subtitle: String,
        val value: String,
        val value2: String = ""
    )
}

fun Process.toDisplayItem(): MainActivity.DisplayItem {
    return MainActivity.DisplayItem(
        id = id,
        title = name,
        subtitle = "Kod: $code",
        value = erpProcessCode ?: "-"
    )
}

fun Machine.toDisplayItem(): MainActivity.DisplayItem {
    return MainActivity.DisplayItem(
        id = id,
        title = name,
        subtitle = "Kod: $code",
        value = erpMachineCode ?: "-"
    )
}

fun Personnel.toDisplayItem(): MainActivity.DisplayItem {
    return MainActivity.DisplayItem(
        id = id,
        title = name,
        subtitle = "Dept: ${department ?: "-"}",
        value = code
    )
}
