'use client';

import { useParams, useRouter } from 'next/navigation';
import Stack from '@mui/material/Stack';
import {
  Alert,
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  Paper,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useDeletePlayerMutation, useGetGameQuery, useUpdatePlayerMutation } from '@/redux/api';
import { PlayerCard } from '@/components/PlayerCard';
import Button from '@mui/material/Button';
import { GameStatus, gameStatusDisplay } from '@/game/game';
import { ContentCopy } from '@mui/icons-material';
import { useAppDispatch } from '@/redux/hooks';
import { showNotification } from '@/redux/notification';
import { useEffect, useState } from 'react';
import { socket } from '@/websocket/client/socket';
import { PlayerType } from '@/player/player';

export default function Lobby() {
  // Local component state
  const [pendingLeave, setPendingLeave] = useState(false);
  const [playerType, setPlayerType] = useState<PlayerType | undefined>(undefined);
  const [storedGameId, setStoredGameId] = useState<string | null>(null);
  const [storedPlayerId, setStoredPlayerId] = useState<number | null>(null);

  const params = useParams();

  const router = useRouter();

  const gameId = params.id;

  if (Array.isArray(gameId)) {
    throw new Error(`${gameId} is not an array`);
  }

  if (!gameId) {
    throw new Error(`${gameId} is not defined`);
  }

  const getGameStatus = () => {
    return (
      gameData && (
        <Stack spacing={2} direction={'row'} sx={{ alignItems: 'center' }}>
          {gameData.status === GameStatus.READY ? null : (
            <CircularProgress style={{ height: 20, width: 20 }} />
          )}
          <Typography variant={'body2'} sx={{ fontWeight: 'bold' }}>
            {gameStatusDisplay(
              gameData.status ?? GameStatus.WAITING_FOR_PLAYERS,
              gameData.players.length,
            )}
          </Typography>
        </Stack>
      )
    );
  };

  // Redux hooks
  const dispatch = useAppDispatch();

  // RTK hooks
  const {
    data: gameData,
    error: gameDataError,
    isLoading: gameLoading,
    isFetching: gameFetching,
  } = useGetGameQuery(gameId);

  const [deletePlayer, { isLoading: deletePlayerLoading }] = useDeletePlayerMutation();
  const [updatePlayer, { isLoading: updatePlayerLoading }] = useUpdatePlayerMutation();

  useEffect(() => {
    const handleStorageUpdate = () => {
      const joinedGameId = localStorage.getItem('gameId');
      const joinedPlayerId = localStorage.getItem('playerId');

      if (joinedGameId && joinedPlayerId) {
        console.log(
          `Found existing game and player ID in local storage: ${joinedGameId}, ${joinedPlayerId}`,
        );
      }

      setStoredGameId(joinedGameId);
      if (joinedPlayerId) setStoredPlayerId(parseInt(joinedPlayerId, 10));
    };

    window.addEventListener('storage', handleStorageUpdate);

    handleStorageUpdate();

    return () => window.removeEventListener('storage', handleStorageUpdate);
  }, []);

  useEffect(() => {
    if (gameData) {
      const player = gameData.players.find((player) => storedPlayerId === player.id);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (player) setPlayerType(player.type);
    }
  }, [gameData, storedPlayerId]);

  // Event handlers
  const handleUpdatePlayer = (newPlayerType: PlayerType) => {
    if (storedGameId && storedPlayerId) {
      const currentPlayer = gameData?.players.find((p) => p.id === storedPlayerId);
      if (currentPlayer) {
        updatePlayer({
          gameId: storedGameId,
          playerId: storedPlayerId,
          player: {
            ...currentPlayer,
            type: newPlayerType,
          },
        })
          .unwrap()
          .then(() => {
            socket.emit('playerUpdated', { gameId: storedGameId });
          });
        setPlayerType(newPlayerType);
      }
    }
  };

  const handleLeaveGame = () => {
    // Get the game and player IDs from local storage
    const gameId = localStorage.getItem('gameId');
    const playerId = localStorage.getItem('playerId');

    if (!gameId || !playerId) {
      return;
    }

    deletePlayer({ gameId, playerId: parseInt(playerId, 10) })
      .unwrap()
      .then(() => {
        socket.emit('leaveGame', { gameId: gameId, playerId: playerId });
        // Clear the game and player IDs from local storage
        localStorage.removeItem('gameId');
        localStorage.removeItem('playerId');

        // Redirect the user to the home page
        router.push('/');
      })
      .catch(() => {
        console.error('Failed to leave game');
      });
  };

  if (gameDataError) {
    return <Alert severity="error">Failed to retrieve game</Alert>;
  }

  return (
    <>
      <Dialog
        open={pendingLeave}
        onClose={() => setPendingLeave(false)}
        slotProps={{ paper: { sx: { px: 4, py: 2, borderRadius: 4 } } }}
      >
        <DialogTitle>Are you sure?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure that you want to leave the game lobby? You will forfeit your spot, and will
            need to re-join the game if you change your mind.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant={'contained'} onClick={() => setPendingLeave(false)}>
            Cancel
          </Button>
          <Button
            disabled={deletePlayerLoading}
            endIcon={deletePlayerLoading ? <CircularProgress /> : null}
            variant={'contained'}
            color={'error'}
            onClick={handleLeaveGame}
          >
            Leave
          </Button>
        </DialogActions>
      </Dialog>
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}
      >
        <Paper elevation={6} sx={{ px: 4, py: 6, borderRadius: 4, width: '50%' }}>
          <Stack spacing={2} sx={{ alignItems: 'center' }}>
            {gameData && !gameLoading && !gameFetching ? (
              <>
                <Stack direction={'row'} spacing={2}>
                  <Typography
                    variant={'h6'}
                    sx={{ fontWeight: 'bold' }}
                  >{`${gameData.name} - ${gameData.id}`}</Typography>
                  <Button
                    variant={'outlined'}
                    endIcon={<ContentCopy />}
                    onClick={() => {
                      navigator.clipboard.writeText(gameData.id).then(() =>
                        dispatch(
                          showNotification({
                            message: 'Copied',
                            severity: 'success',
                          }),
                        ),
                      );
                    }}
                  >
                    Copy code
                  </Button>
                </Stack>
                <Grid container spacing={2} sx={{ width: '100%' }}>
                  {Array.from({ length: 4 }, (_, i) => i).map((index) => {
                    const player = gameData.players[index];
                    return (
                      <Grid key={index} size={6}>
                        {player ? (
                          <PlayerCard player={player} />
                        ) : (
                          <Skeleton key={index} variant={'rectangular'} height={80} />
                        )}
                      </Grid>
                    );
                  })}
                </Grid>
              </>
            ) : (
              <Skeleton variant={'rectangular'} animation={'wave'} />
            )}
            <ToggleButtonGroup
              color={'primary'}
              value={playerType}
              exclusive
              onChange={(event, newPlayerType) => {
                if (!newPlayerType) return;
                handleUpdatePlayer(newPlayerType);
              }}
            >
              <ToggleButton value={PlayerType.CHASER}>Chaser</ToggleButton>
              <ToggleButton value={PlayerType.PLAYER}>Player</ToggleButton>
            </ToggleButtonGroup>
            {getGameStatus()}
            <Button
              endIcon={pendingLeave ? <CircularProgress size={20} /> : null}
              color={'error'}
              disabled={pendingLeave}
              variant={'contained'}
              onClick={() => setPendingLeave(true)}
            >
              Leave game lobby
            </Button>
          </Stack>
        </Paper>
      </Box>
    </>
  );
}
