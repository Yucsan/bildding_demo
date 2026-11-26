package com.marketplace.service;

import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

import org.springframework.stereotype.Service;

import com.google.api.client.http.FileContent;
import com.google.api.services.drive.Drive;
import com.google.api.services.drive.model.File;
import com.google.api.services.drive.model.Permission;

import lombok.Data;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Data
public class DriveStorageService {

	private final Drive drive;
	private final String rootFolderId = "1vHUVcgKA55e3SsG1BDJoNMkFXkhRZtzG";

	/** Sube un archivo y devuelve su metadata de Drive */
	public File uploadFile(InputStream in, String filename, String mimeType) throws IOException {
		File fileMetadata = new File();
		fileMetadata.setName(filename);
		fileMetadata.setParents(List.of(rootFolderId));

		FileContent mediaContent = new FileContent(mimeType, toTempFile(in));
		// Sólo necesitamos el ID
		File uploaded = drive.files().create(fileMetadata, mediaContent).setFields("id").execute();

		// Hazla pública
		Permission publicPerm = new Permission().setType("anyone").setRole("reader");
		drive.permissions().create(uploaded.getId(), publicPerm).execute();

		return uploaded;
	}

	/** Elimina un archivo de Drive por su ID */
	public void deleteFile(String fileId) throws IOException {
		drive.files().delete(fileId).execute();
	}

	/** Convierte InputStream a File temporal (necesario para FileContent) */
	private java.io.File toTempFile(InputStream in) throws IOException {
		java.io.File temp = java.io.File.createTempFile("upload-", null);
		try (FileOutputStream out = new FileOutputStream(temp)) {
			in.transferTo(out);
		}
		return temp;
	}

	public InputStream downloadFile(String driveFileId) throws IOException {
		return drive.files().get(driveFileId).executeMediaAsInputStream();
	}

	public String getMimeType(String driveFileId) throws IOException {
		File meta = drive.files().get(driveFileId).setFields("mimeType").execute();
		return meta.getMimeType();
	}
}
